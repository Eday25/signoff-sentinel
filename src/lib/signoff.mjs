// Signoff Sentinel — deterministic approval-audit engine.
// Pure functions, no network, no LLM. Same input => same verdict, every time.
// That determinism is the product: an audit receipt a finance/legal reviewer
// can re-run and get the identical answer.

const APPROVAL_PATTERNS = [
  /\bapproved\b/i, /\bapprove\b/i, /\bsign(?:ed)?[- ]?off\b/i, /\blgtm\b/i,
  /\bgo ahead\b/i, /\bgreen[- ]?light(?:ed)?\b/i, /\baccepted\b/i,
  // Bahasa Indonesia — approvals in SEA teams rarely happen in English only.
  /\bdisetujui\b/i, /\bsetuju\b/i, /\boke lanjut\b/i, /\bsilakan lanjut\b/i,
  /\bacc\b/i, // common ID shorthand for approval
];
const REJECTION_PATTERNS = [
  /\brejected\b/i, /\bnot approved\b/i, /\bdo not proceed\b/i, /\bblocked\b/i,
  /\bditolak\b/i, /\bbelum disetujui\b/i, /\bjangan lanjut\b/i, /\btidak setuju\b/i,
];
const NEGATION_BEFORE = /\b(not|never|no longer|belum|tidak|jangan)\s+(\w+\s+){0,2}$/i;

// Fields whose change after an approval makes that approval stale.
// Weight = how material the change is to what was actually approved.
export const MATERIAL_FIELDS = {
  summary: 3, description: 3, priority: 2, duedate: 2,
  timeestimate: 2, timeoriginalestimate: 2, labels: 1,
  'story points': 2, customfield_10016: 2, assignee: 1,
};

// Keyword -> role that must sign off before work proceeds.
const ROLE_RULES = [
  { role: 'Finance', re: /\b(budget|vendor|payment|invoice|purchase|procurement|harga|anggaran|pembayaran|tagihan)\b/i },
  { role: 'Legal', re: /\b(contract|nda|legal|terms|agreement|kontrak|perjanjian|hukum)\b/i },
  { role: 'Security', re: /\b(security|access|permission|data export|pii|keamanan|akses|data pribadi)\b/i },
  { role: 'People/HR', re: /\b(hiring|offer letter|salary|headcount|rekrut|gaji|karyawan)\b/i },
  { role: 'Marketing', re: /\b(launch|campaign|press|public announcement|rilis|kampanye|pengumuman)\b/i },
];

export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).join(' ');
  const own = node.text || '';
  const kids = node.content ? adfToText(node.content) : '';
  return [own, kids].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

export function classifySignal(text = '') {
  const t = String(text);
  // Rejection wins over approval in the same comment ("not approved" contains "approved").
  if (REJECTION_PATTERNS.some((re) => re.test(t))) return 'rejection';
  for (const re of APPROVAL_PATTERNS) {
    const m = t.match(re);
    if (m) {
      const before = t.slice(Math.max(0, m.index - 24), m.index);
      if (NEGATION_BEFORE.test(before)) continue;
      return 'approval';
    }
  }
  return null;
}

const ROLE_TAGS = {
  finance: 'Finance', legal: 'Legal', security: 'Security',
  'people/hr': 'People/HR', hr: 'People/HR', marketing: 'Marketing',
};

export function inferRole(text = '') {
  const m = String(text).match(/\[(Finance|Legal|Security|People\/HR|HR|Marketing)\]/i);
  // Normalize case: "[LEGAL] approved" must cover the Legal requirement,
  // not register as a distinct "LEGAL" role that never matches.
  return m ? ROLE_TAGS[m[1].toLowerCase()] : null;
}

export function requiredRoles(issue) {
  const hay = [issue.summary, issue.descriptionText, ...(issue.labels || [])].join(' ');
  return ROLE_RULES.filter((r) => r.re.test(hay)).map((r) => r.role);
}

// FNV-1a 64-bit — small, dependency-free, stable across Forge/local/demo.
export function receiptHash(str) {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < str.length; i++) {
    h ^= BigInt(str.charCodeAt(i));
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h.toString(16).padStart(16, '0');
}

const ts = (v) => (v ? new Date(v).getTime() : 0);

/**
 * Audit one issue.
 * issue: {key, summary, descriptionText, reporter, labels,
 *         comments:[{author, body, created}],
 *         changelog:[{author, created, items:[{field, fromString, toString}]}]}
 */
export function auditSignoff(issue, now = Date.now()) {
  const comments = [...(issue.comments || [])].sort((a, b) => ts(a.created) - ts(b.created));
  const signals = comments
    .map((c) => ({ author: c.author, created: c.created, kind: classifySignal(c.body),
                   role: inferRole(c.body), excerpt: String(c.body).slice(0, 140) }))
    .filter((s) => s.kind);

  const approvals = signals.filter((s) => s.kind === 'approval');
  const rejections = signals.filter((s) => s.kind === 'rejection');
  const latestApproval = approvals[approvals.length - 1] || null;
  const latestRejection = rejections[rejections.length - 1] || null;
  const rejectedAfterApproval = latestRejection &&
    (!latestApproval || ts(latestRejection.created) > ts(latestApproval.created));

  // Scope changes that landed AFTER the latest approval = approval is stale.
  const staleChanges = [];
  if (latestApproval) {
    for (const entry of issue.changelog || []) {
      if (ts(entry.created) <= ts(latestApproval.created)) continue;
      for (const item of entry.items || []) {
        const w = MATERIAL_FIELDS[String(item.field).toLowerCase()];
        if (w) staleChanges.push({ field: item.field, weight: w, author: entry.author,
          created: entry.created, from: item.fromString ?? '', to: item.toString ?? '' });
      }
    }
  }
  const staleWeight = staleChanges.reduce((n, c) => n + c.weight, 0);

  // Segregation of duties: requester approving their own request.
  const selfApproved = approvals.some((a) => issue.reporter && a.author === issue.reporter);

  const required = requiredRoles(issue);
  const coveredRoles = new Set(approvals.map((a) => a.role).filter(Boolean));
  const missingRoles = required.filter((r) => !coveredRoles.has(r));

  const approvers = [...new Set(approvals.map((a) => a.author))];
  const approvalAgeDays = latestApproval
    ? Math.floor((now - ts(latestApproval.created)) / 86400000) : null;

  let score = 100;
  const findings = [];
  if (!latestApproval) { score -= 60; findings.push({ level: 'critical', code: 'NO_APPROVAL',
    message: 'No approval found in comments. Work has no recorded sign-off.' }); }
  if (rejectedAfterApproval) { score -= 40; findings.push({ level: 'critical', code: 'REJECTED',
    message: `Latest decision is a rejection by ${latestRejection.author} (${latestRejection.created}).` }); }
  if (staleChanges.length) { score -= Math.min(35, 12 + staleWeight * 5);
    findings.push({ level: 'warning', code: 'STALE_APPROVAL',
      message: `Scope changed ${staleChanges.length}x after approval (${[...new Set(staleChanges.map(c=>c.field))].join(', ')}). The approval no longer covers what will ship.` }); }
  if (selfApproved) { score -= 25; findings.push({ level: 'warning', code: 'SELF_APPROVAL',
    message: 'Reporter approved their own request — segregation-of-duties conflict.' }); }
  for (const role of missingRoles) { score -= 15; findings.push({ level: 'warning',
    code: 'MISSING_ROLE', message: `${role} sign-off required by content, none recorded. Tag a comment [${role}] approved.` }); }
  if (approvalAgeDays !== null && approvalAgeDays > 30 && staleChanges.length) {
    score -= 10; findings.push({ level: 'info', code: 'OLD_APPROVAL',
      message: `Approval is ${approvalAgeDays} days old and scope has moved since.` }); }
  score = Math.max(0, Math.min(100, score));

  const verdict = rejectedAfterApproval ? 'REJECTED'
    : !latestApproval ? 'NO SIGN-OFF'
    : staleChanges.length ? 'STALE — RE-APPROVE'
    : (selfApproved || missingRoles.length) ? 'CONDITIONAL'
    : 'READY';

  const nextActions = [];
  if (verdict === 'NO SIGN-OFF') nextActions.push('Ask the accountable owner to comment an explicit approval (e.g. "[Finance] approved").');
  if (staleChanges.length) nextActions.push(`Re-confirm approval after: ${staleChanges.map(c => `${c.field}: "${c.from}" -> "${c.to}"`).join('; ')}`);
  if (selfApproved) nextActions.push('Get a second approver who is not the reporter.');
  for (const r of missingRoles) nextActions.push(`Request ${r} sign-off.`);
  if (verdict === 'READY') nextActions.push('None — sign-off covers current scope. Paste the receipt into the ticket for audit.');

  // Receipt covers the full audited state, not just counts: two tickets with
  // the same verdict but different stale before->after values (or a renamed
  // summary) must not share a receipt ID.
  const receiptCore = [issue.key, issue.summary || '', verdict, score,
    approvers.join(','), latestApproval?.created || '-',
    signals.map((s) => `${s.kind}:${s.author}:${s.created}:${s.role || '-'}`).join(','),
    staleChanges.map((c) => `${c.field}:${c.from}->${c.to}`).join(','),
    missingRoles.join(','), findings.map((f) => f.code).join(',')].join('|');
  const receipt = {
    id: receiptHash(receiptCore), issueKey: issue.key, verdict, score,
    approvers, latestApprovalAt: latestApproval?.created || null,
    staleChangeCount: staleChanges.length, missingRoles, generatedAt: new Date(now).toISOString(),
  };
  return { verdict, score, findings, signals, staleChanges, requiredRoles: required,
           missingRoles, approvers, approvalAgeDays, nextActions, receipt,
           receiptMarkdown: renderReceipt(issue, receipt, findings, nextActions) };
}

export function renderReceipt(issue, r, findings, nextActions) {
  const lines = [
    `## Signoff Sentinel receipt — ${issue.key}`,
    `**Verdict:** ${r.verdict} · **Score:** ${r.score}/100 · **Receipt:** \`${r.id}\``,
    `**Approvers:** ${r.approvers.join(', ') || 'none'} · **Latest approval:** ${r.latestApprovalAt || '—'}`,
    `**Stale scope changes after approval:** ${r.staleChangeCount} · **Missing roles:** ${r.missingRoles.join(', ') || 'none'}`,
    '', '### Findings',
    ...(findings.length ? findings.map((f) => `- [${f.level}] ${f.message}`) : ['- None.']),
    '', '### Next actions', ...nextActions.map((a) => `- ${a}`),
    '', `_Deterministic audit (no LLM). Re-running on the same ticket state reproduces receipt \`${r.id}\`._`,
  ];
  return lines.join('\n');
}
