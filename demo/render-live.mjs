// Renders assets/panel-ready.html + assets/panel-stale.html — LOCAL renders
// of the two hero issues as seeded live on one-atlas-pnyo.atlassian.net
// (PROC-126 READY 100, PROC-127 STALE 50; verified 9 Dec 2026 via the
// temporary seed webtrigger audit, since removed). Verdicts/scores/receipts
// below are the live audit results; issue text mirrors demo/fixtures.mjs.
// These are NOT screenshots of the live Jira UI — the banner says so.
// Replace with real panel screenshots once a logged-in browser is available.
// Run: node demo/render-live.mjs, then screenshot each HTML at 1280x800.
import { writeFileSync, mkdirSync } from 'node:fs';

const esc = (s) => String(s).replace(/[&<>"]/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const PAGES = [
  { file: 'panel-stale', key: 'PROC-127', verdict: 'STALE — RE-APPROVE', score: 50,
    color: '#ae2e24', receipt: 'cec8041223f817f4',
    summary: 'Expand vendor contract x3 — add 2 warehouses, budget IDR 1.44M',
    description: 'Originally a straight renewal. Now expanding the vendor contract to three warehouses; budget grows from IDR 480jt to IDR 1.44M, new agreement terms for the added sites still being drafted.',
    reporter: 'Edi Sulistiyanto', approvers: 'Signoff Sentinel',
    comments: [
      ['Signoff Sentinel', '[Finance] approved for the IDR 480jt renewal as scoped.'],
      ['Signoff Sentinel', 'Update: leadership wants all three warehouses under one contract. Editing scope now, will re-confirm after.'],
    ],
    findings: [
      '[warning] Scope changed after approval (summary, priority, duedate, timeestimate, labels). The approval no longer covers what will ship.',
      '[warning] Legal sign-off required by content, none recorded. Tag a comment [Legal] approved.',
    ],
    actions: ['Re-confirm approval after the scope changes.', 'Request Legal sign-off.'],
    note: 'After the approval: summary, priority, due date and estimate all changed. The thread still shows “[Finance] approved”.' },
  { file: 'panel-ready', key: 'PROC-126', verdict: 'READY', score: 100,
    color: '#216e4e', receipt: 'd5fadff1bd2e8a35',
    summary: 'Renew vendor contract — PT Sinar Logistik, FY2027',
    description: 'Renew the warehousing vendor contract for 12 months. Budget unchanged at IDR 480jt/year, payment terms net-30, agreement clauses identical to FY2026.',
    reporter: 'Edi Sulistiyanto', approvers: 'Signoff Sentinel',
    comments: [
      ['Signoff Sentinel', '[Finance] approved — budget line PROC-221 covers the IDR 480jt renewal.'],
      ['Signoff Sentinel', '[Legal] disetujui, silakan lanjut. Klausul perjanjian sama seperti tahun lalu.'],
    ],
    findings: [],
    actions: ['None — sign-off covers current scope. Paste the receipt into the ticket for audit.'],
    note: 'Clean sign-off: Finance (EN) + Legal (Bahasa Indonesia) approve, scope untouched since.' },
];

function page(p) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Signoff Sentinel — ${esc(p.key)} ${esc(p.verdict)} (local render)</title>
<style>
  * { box-sizing: border-box; margin: 0; font-family: -apple-system, "Segoe UI", Roboto, sans-serif; }
  body { background: #f4f5f7; color: #172b4d; width: 1280px; }
  .banner { background: #fffae6; border-bottom: 2px solid #f5cd47; color: #7f5f01;
    font-size: 14px; font-weight: 600; padding: 8px 20px; }
  .topbar { background: #0747a6; color: #fff; padding: 10px 20px; font-weight: 700; font-size: 15px; }
  .layout { display: flex; gap: 24px; padding: 20px; }
  .issue { flex: 1.5; background: #fff; border-radius: 6px; padding: 20px 24px; }
  .crumb { color: #5e6c84; font-size: 13px; margin-bottom: 6px; }
  h1 { font-size: 22px; line-height: 1.3; margin-bottom: 12px; }
  .desc { font-size: 14px; line-height: 1.55; color: #253858; margin-bottom: 18px; }
  h3 { font-size: 14px; margin-bottom: 10px; }
  .comment { border-left: 3px solid #dfe1e6; padding: 4px 0 4px 12px; margin-bottom: 12px; }
  .comment .who { font-size: 13px; font-weight: 700; }
  .comment p { font-size: 14px; line-height: 1.5; margin-top: 2px; }
  .rail { flex: 1; }
  .panel { background: #fff; border: 1px solid #dfe1e6; border-radius: 6px; padding: 16px; }
  .panel-head { font-size: 13px; font-weight: 700; text-transform: uppercase;
    letter-spacing: .04em; color: #42526e; margin-bottom: 10px; }
  .score-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .score { font-size: 26px; font-weight: 800; }
  .lozenge { color: #fff; font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 3px; }
  .meta { font-size: 13px; color: #42526e; margin-bottom: 10px; }
  h4 { font-size: 13px; margin: 10px 0 6px; }
  .finding { font-size: 13px; line-height: 1.5; margin-bottom: 5px; }
  .receipt { font-size: 12px; color: #5e6c84; margin: 10px 0; }
  button { background: #f4f5f7; border: 1px solid #dfe1e6; border-radius: 3px;
    padding: 6px 12px; font-size: 13px; font-weight: 600; color: #172b4d; }
</style></head><body>
<div class="banner">LOCAL RENDER — live-seeded issue ${esc(p.key)} on one-atlas-pnyo.atlassian.net, verdict verified 9 Dec 2026. Not a live Jira screenshot.</div>
<div class="topbar">Jira&nbsp;&nbsp;·&nbsp;&nbsp;Procurement</div>
<div class="layout">
  <main class="issue">
    <div class="crumb">Projects / Procurement / ${esc(p.key)}</div>
    <h1>${esc(p.summary)}</h1>
    <p class="desc">${esc(p.description)}</p>
    <p class="desc">Reporter: ${esc(p.reporter)}</p>
    <h3>Comments</h3>
    ${p.comments.map(([who, body]) => `<div class="comment">
      <span class="who">${esc(who)}</span><p>${esc(body)}</p></div>`).join('')}
    <p class="desc" style="margin-top:16px;font-weight:600">${esc(p.note)}</p>
  </main>
  <aside class="rail"><section class="panel">
    <div class="panel-head">Signoff Sentinel</div>
    <div class="score-row"><span class="score">${p.score}/100</span>
      <span class="lozenge" style="background:${p.color}">${esc(p.verdict)}</span></div>
    <p class="meta">Approvers: ${esc(p.approvers)}</p>
    ${p.findings.length ? `<h4>Findings</h4>${p.findings.map((x) =>
      `<p class="finding">• ${esc(x)}</p>`).join('')}` : ''}
    <h4>Next actions</h4>
    ${p.actions.map((a) => `<p class="finding">• ${esc(a)}</p>`).join('')}
    <p class="receipt">Receipt <code>${esc(p.receipt)}</code> — deterministic, re-runnable, no LLM.</p>
    <button>Re-audit</button>
  </section></aside>
</div>
</body></html>
`;
}

mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
for (const p of PAGES) {
  writeFileSync(new URL(`../assets/${p.file}.html`, import.meta.url), page(p));
  console.log(`wrote assets/${p.file}.html (${p.key} ${p.verdict} ${p.score}/100, local render)`);
}
