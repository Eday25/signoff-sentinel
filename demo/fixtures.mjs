// Realistic demo fixtures — the single source of truth for `npm run demo`,
// the fixture tests, the static panel mock, and the seed issues you recreate
// on the Forge dev site for the demo video (see demo/SEED-ISSUES.md).
//
// Each fixture is in the engine's normalized issue shape (what src/index.js
// builds from the Jira REST response), plus `jiraSeed`: the exact fields,
// comments (in order), and post-approval edits to type into a real Jira
// issue so the live panel reproduces the same verdict.
//
// Timestamps are fixed so receipts are reproducible. DEMO_NOW is the "now"
// the demo/tests/mock audit against; on a live site the verdicts hold as
// long as you create comments before edits, in the order listed.

export const DEMO_NOW = Date.parse('2026-12-09T00:00:00Z');

export const FIXTURES = [
  {
    id: 'clean-ready',
    title: 'Clean sign-off — Finance (EN) + Legal (ID) approve, scope untouched',
    expected: { verdict: 'READY', score: 100, missingRoles: [], findingCodes: [] },
    issue: {
      key: 'OPS-101',
      summary: 'Renew vendor contract — PT Sinar Logistik, FY2027',
      descriptionText:
        'Renew the warehousing vendor contract for 12 months. Budget unchanged ' +
        'at IDR 480jt/year, payment terms net-30, agreement clauses identical to FY2026.',
      reporter: 'Rina Prasetyo',
      labels: ['procurement', 'fy2027'],
      comments: [
        { author: 'Andi Wijaya', created: '2026-12-08T01:12:00Z',
          body: '[Finance] approved — budget line PROC-221 covers the IDR 480jt renewal.' },
        { author: 'Sari Rahmawati', created: '2026-12-08T02:40:00Z',
          body: '[Legal] disetujui, silakan lanjut. Klausul perjanjian sama seperti tahun lalu.' },
      ],
      changelog: [],
    },
    jiraSeed: {
      type: 'Task', priority: 'Medium', labels: ['procurement', 'fy2027'],
      commentsInOrder: [
        '[Finance] approved — budget line PROC-221 covers the IDR 480jt renewal.',
        '[Legal] disetujui, silakan lanjut. Klausul perjanjian sama seperti tahun lalu.',
      ],
      editsAfterApproval: [],
    },
  },
  {
    id: 'stale-scope-tripled',
    title: 'Stale approval — scope tripled after Finance signed off, Legal never did',
    expected: { verdict: 'STALE — RE-APPROVE', score: 50, missingRoles: ['Legal'],
                findingCodes: ['STALE_APPROVAL', 'MISSING_ROLE'] },
    issue: {
      key: 'OPS-102',
      summary: 'Expand vendor contract x3 — add 2 warehouses, budget IDR 1.44M',
      descriptionText:
        'Originally a straight renewal. Now expanding the vendor contract to ' +
        'three warehouses; budget grows from IDR 480jt to IDR 1.44M, new ' +
        'agreement terms for the added sites still being drafted.',
      reporter: 'Rina Prasetyo',
      labels: ['procurement', 'fy2027', 'expansion'],
      comments: [
        { author: 'Andi Wijaya', created: '2026-12-01T01:05:00Z',
          body: '[Finance] approved for the IDR 480jt renewal as scoped.' },
        { author: 'Rina Prasetyo', created: '2026-12-04T09:31:00Z',
          body: 'Update: leadership wants all three warehouses under one contract. Editing scope now, will re-confirm after.' },
      ],
      changelog: [
        { author: 'Rina Prasetyo', created: '2026-12-05T01:20:00Z', items: [
          { field: 'summary', fromString: 'Renew vendor contract — PT Sinar Logistik, FY2027',
            toString: 'Expand vendor contract x3 — add 2 warehouses, budget IDR 1.44M' },
          { field: 'priority', fromString: 'Medium', toString: 'Highest' },
        ] },
        { author: 'Rina Prasetyo', created: '2026-12-06T03:15:00Z', items: [
          { field: 'duedate', fromString: '2026-12-20', toString: '2026-12-12' },
          { field: 'timeestimate', fromString: '3d', toString: '2w' },
        ] },
      ],
    },
    jiraSeed: {
      type: 'Task', priority: 'Medium → Highest (after approval)',
      labels: ['procurement', 'fy2027', 'expansion'],
      createSummary: 'Renew vendor contract — PT Sinar Logistik, FY2027',
      commentsInOrder: [
        '[Finance] approved for the IDR 480jt renewal as scoped.',
        'Update: leadership wants all three warehouses under one contract. Editing scope now, will re-confirm after.',
      ],
      editsAfterApproval: [
        'Summary → "Expand vendor contract x3 — add 2 warehouses, budget IDR 1.44M"',
        'Priority Medium → Highest',
        'Due date 20 Dec → 12 Dec 2026',
        'Estimate 3d → 2w',
      ],
    },
  },
  {
    id: 'self-approved',
    title: 'Self-approval — reporter approves own urgent payment, no Finance sign-off',
    expected: { verdict: 'CONDITIONAL', score: 60, missingRoles: ['Finance'],
                findingCodes: ['SELF_APPROVAL', 'MISSING_ROLE'] },
    issue: {
      key: 'OPS-103',
      summary: 'Pay new vendor invoice INV-8841 — same-day transfer',
      descriptionText:
        'Urgent payment for the new packaging vendor invoice, IDR 27.5jt. ' +
        'Vendor bank details received by email this morning.',
      reporter: 'Rina Prasetyo',
      labels: ['urgent'],
      comments: [
        { author: 'Rina Prasetyo', created: '2026-12-08T04:02:00Z',
          body: 'approved, lanjut transfer hari ini juga ya' },
      ],
      changelog: [],
    },
    jiraSeed: {
      type: 'Task', priority: 'High', labels: ['urgent'],
      commentsInOrder: ['approved, lanjut transfer hari ini juga ya  (posted by the reporter herself)'],
      editsAfterApproval: [],
    },
  },
  {
    id: 'no-signoff-id',
    title: 'No sign-off yet — hiring request in Bahasa Indonesia, HR has not decided',
    expected: { verdict: 'NO SIGN-OFF', score: 25, missingRoles: ['People/HR'],
                findingCodes: ['NO_APPROVAL', 'MISSING_ROLE'] },
    issue: {
      key: 'OPS-104',
      summary: 'Rekrut karyawan gudang shift malam — 2 orang',
      descriptionText:
        'Butuh 2 karyawan gudang untuk shift malam mulai Januari. Kisaran gaji ' +
        'sesuai standar operasional, headcount sudah masuk rencana Q1.',
      reporter: 'Dimas Aditya',
      labels: ['hiring'],
      comments: [
        { author: 'Dimas Aditya', created: '2026-12-07T06:45:00Z',
          body: 'CV kandidat sudah masuk 14 orang, menunggu jadwal interview dari tim HR.' },
        { author: 'Putri Ayu', created: '2026-12-08T03:10:00Z',
          body: 'Sedang ditinjau, kabar lanjutan menyusul minggu ini.' },
      ],
      changelog: [],
    },
    jiraSeed: {
      type: 'Task', priority: 'Medium', labels: ['hiring'],
      commentsInOrder: [
        'CV kandidat sudah masuk 14 orang, menunggu jadwal interview dari tim HR.',
        'Sedang ditinjau, kabar lanjutan menyusul minggu ini.',
      ],
      editsAfterApproval: [],
    },
  },
  {
    id: 'rejected-id',
    title: 'Rejected after approval — Security blocks the PII export (ID rejection)',
    expected: { verdict: 'REJECTED', score: 60, missingRoles: [],
                findingCodes: ['REJECTED'] },
    issue: {
      key: 'OPS-105',
      summary: 'Export customer PII to analytics tool',
      descriptionText:
        'Nightly data export of customer records to the analytics workspace. ' +
        'Needs security review: who gets access, retention, encryption at rest.',
      reporter: 'Bima Nugraha',
      labels: ['data', 'analytics'],
      comments: [
        { author: 'Laras Sekar', created: '2026-12-06T02:00:00Z',
          body: '[Security] approved for an anonymized sample only, not production data.' },
        { author: 'Laras Sekar', created: '2026-12-08T05:26:00Z',
          body: '[Security] ditolak untuk data produksi — jangan lanjut sebelum enkripsi dan akses berbasis peran aktif.' },
      ],
      changelog: [],
    },
    jiraSeed: {
      type: 'Task', priority: 'High', labels: ['data', 'analytics'],
      commentsInOrder: [
        '[Security] approved for an anonymized sample only, not production data.',
        '[Security] ditolak untuk data produksi — jangan lanjut sebelum enkripsi dan akses berbasis peran aktif.',
      ],
      editsAfterApproval: [],
    },
  },
  {
    id: 'recovered-after-rejection',
    title: 'Recovered — "belum disetujui" first, then explicit approval (negation guard)',
    expected: { verdict: 'READY', score: 100, missingRoles: [], findingCodes: [] },
    issue: {
      key: 'OPS-106',
      summary: 'Launch customer referral campaign — public announcement 15 Dec',
      descriptionText:
        'Referral campaign launch with a public announcement on 15 Dec. ' +
        'Landing page copy and press quote need Marketing sign-off first.',
      reporter: 'Putri Ayu',
      labels: ['growth'],
      comments: [
        { author: 'Dewi Lestari', created: '2026-12-05T07:18:00Z',
          body: '[Marketing] belum disetujui — copy landing page belum final, tunggu revisi.' },
        { author: 'Dewi Lestari', created: '2026-12-08T06:03:00Z',
          body: '[Marketing] acc, silakan lanjut. Copy final sudah oke.' },
      ],
      changelog: [],
    },
    jiraSeed: {
      type: 'Task', priority: 'Medium', labels: ['growth'],
      commentsInOrder: [
        '[Marketing] belum disetujui — copy landing page belum final, tunggu revisi.',
        '[Marketing] acc, silakan lanjut. Copy final sudah oke.',
      ],
      editsAfterApproval: [],
    },
  },
];
