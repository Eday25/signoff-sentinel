// Named imports only: default-import interop with the CJS @forge packages
// broke under webpack ("out_namespaceObject is not a constructor" on
// `new Resolver()` in the live panel, 9 Dec 2026).
import { makeResolver } from '@forge/resolver';
import { asUser, route } from '@forge/api';
import { auditSignoff, adfToText, classifySignal, inferRole } from './lib/signoff.mjs';

const PAGE = 100;
const MAX_PAGES = 10; // 1,000 comments / changelog entries — plenty for an audit

// Jira paginates comments and changelog; the embedded copies on the issue
// payload are truncated on long threads, which could hide the very approval
// (or post-approval edit) being audited. Page through the dedicated
// endpoints, falling back to the embedded copy if a page request fails.
async function fetchPaged(issueKey, kind, embedded) {
  const out = [];
  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const startAt = page * PAGE;
      const res = kind === 'comment'
        ? await asUser().requestJira(
            route`/rest/api/3/issue/${issueKey}/comment?startAt=${startAt}&maxResults=${PAGE}&orderBy=created`)
        : await asUser().requestJira(
            route`/rest/api/3/issue/${issueKey}/changelog?startAt=${startAt}&maxResults=${PAGE}`);
      if (!res.ok) throw new Error(`Jira returned ${res.status} for ${issueKey} ${kind}`);
      const data = await res.json();
      const batch = kind === 'comment' ? (data.comments || []) : (data.values || []);
      out.push(...batch);
      if (batch.length < PAGE || out.length >= (data.total ?? out.length)) break;
    }
    return out.length ? out : embedded;
  } catch {
    return embedded;
  }
}

async function fetchIssue(issueKey) {
  const res = await asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?expand=changelog&fields=summary,description,reporter,assignee,labels,comment,priority,duedate,timeestimate,timeoriginalestimate,customfield_10016`
  );
  if (!res.ok) throw new Error(`Jira returned ${res.status} for ${issueKey}`);
  const data = await res.json();
  const f = data.fields || {};
  const [rawComments, rawChangelog] = await Promise.all([
    fetchPaged(issueKey, 'comment', f.comment?.comments || []),
    fetchPaged(issueKey, 'changelog', data.changelog?.histories || []),
  ]);
  return {
    key: data.key,
    summary: f.summary || '',
    descriptionText: adfToText(f.description),
    reporter: f.reporter?.displayName || null,
    labels: f.labels || [],
    comments: rawComments.map((c) => ({
      author: c.author?.displayName || 'unknown',
      body: adfToText(c.body),
      created: c.created,
    })),
    changelog: rawChangelog.map((h) => ({
      author: h.author?.displayName || 'unknown',
      created: h.created,
      items: (h.items || []).map((i) => ({
        field: i.field, fromString: i.fromString, toString: i.toString,
      })),
    })),
  };
}

export const handler = makeResolver({
  getSignoffAudit: async ({ context }) => {
    const issueKey = context?.extension?.issue?.key;
    if (!issueKey) throw new Error('No issue in context');
    return auditSignoff(await fetchIssue(issueKey));
  },
});

// Rovo agent + MCP tools (same actions, two bonus surfaces).
export async function auditSignoffAction(payload) {
  const issueKey = String(payload?.issueKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9]+-\d+$/.test(issueKey)) {
    return { error: 'Provide a valid issue key, e.g. OPS-101' };
  }
  const r = auditSignoff(await fetchIssue(issueKey));
  return { verdict: r.verdict, score: r.score, findings: r.findings,
           nextActions: r.nextActions, receiptMarkdown: r.receiptMarkdown };
}

export async function checkApprovalTextAction(payload) {
  const text = String(payload?.text || '');
  return { signal: classifySignal(text), role: inferRole(text) };
}
