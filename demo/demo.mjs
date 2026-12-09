// Local demo — no Atlassian account needed. `npm run demo`
// Prints the deterministic receipt for each of the 6 demo fixtures
// (demo/fixtures.mjs): all five verdicts, English + Bahasa Indonesia signals.
import { auditSignoff } from '../src/lib/signoff.mjs';
import { FIXTURES, DEMO_NOW } from './fixtures.mjs';

for (const [i, f] of FIXTURES.entries()) {
  const r = auditSignoff(f.issue, DEMO_NOW);
  console.log(`\n=== ${i + 1}) ${f.issue.key} — ${f.title} ===\n${r.receiptMarkdown}`);
}
