import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditSignoff, classifySignal, adfToText, receiptHash } from '../src/lib/signoff.mjs';

const base = { key: 'OPS-1', summary: 'Renew vendor contract', reporter: 'Rina',
  descriptionText: 'Contract renewal, payment terms unchanged', labels: [], comments: [], changelog: [] };
const NOW = Date.parse('2026-12-09T00:00:00Z');

test('classify: approval EN + ID, rejection wins, negation guard', () => {
  assert.equal(classifySignal('[Finance] approved'), 'approval');
  assert.equal(classifySignal('disetujui, silakan lanjut'), 'approval');
  assert.equal(classifySignal('not approved yet'), 'rejection');
  assert.equal(classifySignal('belum disetujui'), 'rejection');
  assert.equal(classifySignal('looking into it'), null);
});

test('READY: finance+legal approve, no scope change after', () => {
  const r = auditSignoff({ ...base, comments: [
    { author: 'Budi', body: '[Finance] approved', created: '2026-12-08T01:00:00Z' },
    { author: 'Sari', body: '[Legal] sign-off ok', created: '2026-12-08T02:00:00Z' },
  ] }, NOW);
  assert.equal(r.verdict, 'READY'); assert.equal(r.score, 100);
  assert.deepEqual(r.missingRoles, []);
});

test('STALE: budget/summary changed after approval', () => {
  const r = auditSignoff({ ...base, comments: [
      { author: 'Budi', body: '[Finance] approved', created: '2026-12-01T01:00:00Z' },
      { author: 'Sari', body: '[Legal] approved', created: '2026-12-01T02:00:00Z' }],
    changelog: [{ author: 'Rina', created: '2026-12-05T01:00:00Z',
      items: [{ field: 'summary', fromString: 'Renew vendor contract', toString: 'Renew + expand vendor contract x3' }] }],
  }, NOW);
  assert.equal(r.verdict, 'STALE — RE-APPROVE');
  assert.equal(r.staleChanges.length, 1); assert.ok(r.score < 80);
});

test('NO SIGN-OFF + missing roles when nobody approved', () => {
  const r = auditSignoff(base, NOW);
  assert.equal(r.verdict, 'NO SIGN-OFF');
  assert.deepEqual(r.missingRoles.sort(), ['Finance', 'Legal']);
});

test('SELF_APPROVAL: reporter approves own request', () => {
  const r = auditSignoff({ ...base, summary: 'Update onboarding doc', descriptionText: 'docs',
    comments: [{ author: 'Rina', body: 'approved by me', created: '2026-12-08T01:00:00Z' }] }, NOW);
  assert.equal(r.verdict, 'CONDITIONAL');
  assert.ok(r.findings.some((f) => f.code === 'SELF_APPROVAL'));
});

test('REJECTED after approval overrides', () => {
  const r = auditSignoff({ ...base, comments: [
    { author: 'Budi', body: '[Finance] approved', created: '2026-12-01T01:00:00Z' },
    { author: 'Sari', body: '[Legal] rejected — clause 4', created: '2026-12-02T01:00:00Z' }] }, NOW);
  assert.equal(r.verdict, 'REJECTED');
});

test('deterministic receipt + adf text', () => {
  const issue = { ...base, comments: [{ author: 'Budi', body: '[Finance] approved', created: '2026-12-08T01:00:00Z' }] };
  assert.equal(auditSignoff(issue, NOW).receipt.id, auditSignoff(issue, NOW).receipt.id);
  assert.match(receiptHash('x'), /^[0-9a-f]{16}$/);
  assert.equal(adfToText({ content: [{ content: [{ text: 'hello' }, { text: 'world' }] }] }), 'hello world');
});

test('role tags are case-insensitive: [LEGAL] covers Legal', async () => {
  const { inferRole } = await import('../src/lib/signoff.mjs');
  assert.equal(inferRole('[LEGAL] approved'), 'Legal');
  assert.equal(inferRole('[finance] approved'), 'Finance');
  assert.equal(inferRole('[HR] approved'), 'People/HR');
  const r = auditSignoff({ ...base, comments: [
    { author: 'Budi', body: '[FINANCE] approved', created: '2026-12-08T01:00:00Z' },
    { author: 'Sari', body: '[LEGAL] approved', created: '2026-12-08T02:00:00Z' },
  ] }, NOW);
  assert.equal(r.verdict, 'READY');
});

test('receipt changes when the stale before->after values change', () => {
  const mk = (to) => auditSignoff({ ...base, comments: [
      { author: 'Budi', body: '[Finance] approved', created: '2026-12-01T01:00:00Z' },
      { author: 'Sari', body: '[Legal] approved', created: '2026-12-01T02:00:00Z' }],
    changelog: [{ author: 'Rina', created: '2026-12-05T01:00:00Z',
      items: [{ field: 'summary', fromString: 'Renew vendor contract', toString: to }] }],
  }, NOW).receipt.id;
  assert.notEqual(mk('Expand x3'), mk('Expand x10'));
  assert.equal(mk('Expand x3'), mk('Expand x3'));
});
