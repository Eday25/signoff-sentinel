// Renders assets/mock-panel.html — a STATIC MOCK of the Jira issue panel,
// generated from the real engine output on the demo fixtures (OPS-102 stale
// + OPS-101 ready). It is not a screenshot of a live Jira site; the banner
// in the image says so. Use for the Devpost gallery until the Forge dev
// site is up, then replace with a real screenshot.
// Run: npm run mock   (then screenshot the HTML at 1280x800 if desired)
import { writeFileSync, mkdirSync } from 'node:fs';
import { auditSignoff } from '../src/lib/signoff.mjs';
import { FIXTURES, DEMO_NOW } from './fixtures.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LOZENGE = { READY: '#216e4e', CONDITIONAL: '#946f00', 'STALE — RE-APPROVE': '#ae2e24',
                  'NO SIGN-OFF': '#ae2e24', REJECTED: '#ae2e24' };

function panel(f) {
  const r = auditSignoff(f.issue, DEMO_NOW);
  return `<section class="panel">
    <div class="panel-head">Signoff Sentinel</div>
    <div class="score-row"><span class="score">${r.score}/100</span>
      <span class="lozenge" style="background:${LOZENGE[r.verdict]}">${esc(r.verdict)}</span></div>
    <p class="meta">Approvers: ${esc(r.approvers.join(', ') || 'none recorded')}</p>
    ${r.findings.length ? `<h4>Findings</h4>${r.findings.map((x) =>
      `<p class="finding">• [${esc(x.level)}] ${esc(x.message)}</p>`).join('')}` : ''}
    <h4>Next actions</h4>
    ${r.nextActions.map((a) => `<p class="finding">• ${esc(a)}</p>`).join('')}
    <p class="receipt">Receipt <code>${r.receipt.id}</code> — deterministic, re-runnable, no LLM.</p>
    <button>Re-audit</button>
  </section>`;
}

const stale = FIXTURES[1]; // OPS-102, the hero scenario
const ready = FIXTURES[0]; // OPS-101
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Signoff Sentinel — panel mock (static render, demo data)</title>
<style>
  * { box-sizing: border-box; margin: 0; font-family: -apple-system, "Segoe UI", Roboto, sans-serif; }
  body { background: #f4f5f7; color: #172b4d; width: 1280px; }
  .mock-banner { background: #fffae6; border-bottom: 2px solid #f5cd47; color: #7f5f01;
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
  .comment .when { font-size: 12px; color: #5e6c84; font-weight: 400; }
  .comment p { font-size: 14px; line-height: 1.5; margin-top: 2px; }
  .rail { flex: 1; display: flex; flex-direction: column; gap: 16px; }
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
  .caption { font-size: 12px; color: #5e6c84; padding: 0 20px; }
</style></head><body>
<div class="mock-banner">MOCK — static render generated from demo fixtures by the real audit engine. Not a live Jira screenshot.</div>
<div class="topbar">Jira&nbsp;&nbsp;·&nbsp;&nbsp;Operations</div>
<div class="layout">
  <main class="issue">
    <div class="crumb">Projects / Operations / ${esc(stale.issue.key)}</div>
    <h1>${esc(stale.issue.summary)}</h1>
    <p class="desc">${esc(stale.issue.descriptionText)}</p>
    <h3>Comments</h3>
    ${stale.issue.comments.map((c) => `<div class="comment">
      <span class="who">${esc(c.author)}</span> <span class="when">${esc(c.created.slice(0, 10))}</span>
      <p>${esc(c.body)}</p></div>`).join('')}
    <p class="desc" style="margin-top:16px;color:#ae2e24;font-weight:600">
      After the approval: summary, priority, due date and estimate all changed.
      The thread still shows “[Finance] approved”.</p>
  </main>
  <aside class="rail">
    ${panel(stale)}
    <p class="caption">Same panel on ${esc(ready.issue.key)} (clean sign-off, EN + ID approvals):</p>
    ${panel(ready)}
  </aside>
</div>
</body></html>
`;

mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
const out = new URL('../assets/mock-panel.html', import.meta.url);
writeFileSync(out, html);
console.log('wrote assets/mock-panel.html (static mock, demo fixture data)');
