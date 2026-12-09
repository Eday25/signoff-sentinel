import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditSignoff, classifySignal } from '../src/lib/signoff.mjs';
import { FIXTURES, DEMO_NOW } from '../demo/fixtures.mjs';

// The demo fixtures are what judges see in the video and the panel mock,
// so their verdicts are pinned here: if the engine changes a demo verdict,
// this suite fails before the submission copy goes stale.

test('fixtures: every demo issue audits to its documented verdict/score', () => {
  assert.equal(FIXTURES.length, 6);
  for (const f of FIXTURES) {
    const r = auditSignoff(f.issue, DEMO_NOW);
    assert.equal(r.verdict, f.expected.verdict, `${f.issue.key} verdict`);
    assert.equal(r.score, f.expected.score, `${f.issue.key} score`);
    assert.deepEqual(r.missingRoles, f.expected.missingRoles, `${f.issue.key} missingRoles`);
    assert.deepEqual(r.findings.map((x) => x.code), f.expected.findingCodes,
      `${f.issue.key} finding codes`);
  }
});

test('fixtures: all five verdicts are covered by the demo set', () => {
  const verdicts = new Set(FIXTURES.map((f) => f.expected.verdict));
  assert.deepEqual([...verdicts].sort(),
    ['CONDITIONAL', 'NO SIGN-OFF', 'READY', 'REJECTED', 'STALE — RE-APPROVE']);
});

test('fixtures: receipts are deterministic and unique per issue', () => {
  const ids = FIXTURES.map((f) => auditSignoff(f.issue, DEMO_NOW).receipt.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const f of FIXTURES) {
    assert.equal(auditSignoff(f.issue, DEMO_NOW).receipt.id,
      auditSignoff(structuredClone(f.issue), DEMO_NOW).receipt.id, f.issue.key);
  }
});

test('fixtures: bilingual signals — ID approvals count, negations do not', () => {
  // OPS-101 Legal approval is Indonesian only; without it Legal would be missing.
  const ready = auditSignoff(FIXTURES[0].issue, DEMO_NOW);
  assert.deepEqual(ready.approvers.sort(), ['Andi Wijaya', 'Sari Rahmawati']);
  // OPS-106: "belum disetujui" must classify as rejection, later "acc" recovers.
  assert.equal(classifySignal('[Marketing] belum disetujui — copy belum final'), 'rejection');
  assert.equal(classifySignal('[Marketing] acc, silakan lanjut'), 'approval');
  assert.equal(auditSignoff(FIXTURES[5].issue, DEMO_NOW).verdict, 'READY');
  // OPS-104 neutral ID comments produce no signal at all.
  const none = auditSignoff(FIXTURES[3].issue, DEMO_NOW);
  assert.deepEqual(none.signals, []);
});

test('fixtures: stale fixture lists before -> after for every material edit', () => {
  const r = auditSignoff(FIXTURES[1].issue, DEMO_NOW);
  assert.deepEqual(r.staleChanges.map((c) => c.field),
    ['summary', 'priority', 'duedate', 'timeestimate']);
  assert.ok(r.nextActions.some((a) => a.includes('IDR 1.44M')));
});
