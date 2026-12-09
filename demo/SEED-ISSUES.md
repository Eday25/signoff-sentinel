# Seed issues for the dev site (video + judge install check)

> **LIVE 9 Dec 2026:** seeded + verified on https://one-atlas-pnyo.atlassian.net
> in the existing Procurement project (OPS project creation is not possible
> asApp): PROC-126 READY 100, PROC-127 STALE 50, PROC-128 CONDITIONAL 60,
> PROC-129 NO SIGN-OFF 25, PROC-130 REJECTED 60, PROC-131 READY 100.
> Mapping below: OPS-101→PROC-126, OPS-102→PROC-127, OPS-103→PROC-128,
> OPS-104→PROC-129, OPS-105→PROC-130, OPS-106→PROC-131. Details + receipts
> in SUBMISSION.md. The table below remains the recipe for a fresh site.

Recreate these on the Forge dev site after `forge install`, in this order.
Source of truth: `demo/fixtures.mjs` — the offline demo, tests, and panel
mock all use the same data, so the live panel must show the same verdicts.
Comment order matters, and post-approval edits must happen **after** the
approval comment. You need at least two Jira users (or use a second account)
so approver ≠ reporter on OPS-101/102/105/106; OPS-103 is deliberately
self-approved, so post its comment as the reporter.

| Issue | Create with summary | Then comments (in order) | Then edits | Panel must show |
|---|---|---|---|---|
| OPS-101 | Renew vendor contract — PT Sinar Logistik, FY2027 | 1. `[Finance] approved — budget line PROC-221 covers the IDR 480jt renewal.` 2. `[Legal] disetujui, silakan lanjut. Klausul perjanjian sama seperti tahun lalu.` | none | **READY · 100/100** |
| OPS-102 | Renew vendor contract — PT Sinar Logistik, FY2027 | 1. `[Finance] approved for the IDR 480jt renewal as scoped.` 2. `Update: leadership wants all three warehouses under one contract. Editing scope now, will re-confirm after.` | Summary → `Expand vendor contract x3 — add 2 warehouses, budget IDR 1.44M`; Priority Medium → Highest; Due date → 12 Dec; Estimate → 2w | **STALE — RE-APPROVE · 50/100**, Legal missing |
| OPS-103 | Pay new vendor invoice INV-8841 — same-day transfer | `approved, lanjut transfer hari ini juga ya` (as the reporter) | none | **CONDITIONAL · 60/100**, self-approval + Finance missing |
| OPS-104 | Rekrut karyawan gudang shift malam — 2 orang | 1. `CV kandidat sudah masuk 14 orang, menunggu jadwal interview dari tim HR.` 2. `Sedang ditinjau, kabar lanjutan menyusul minggu ini.` | none | **NO SIGN-OFF · 25/100**, People/HR missing |
| OPS-105 | Export customer PII to analytics tool | 1. `[Security] approved for an anonymized sample only, not production data.` 2. `[Security] ditolak untuk data produksi — jangan lanjut sebelum enkripsi dan akses berbasis peran aktif.` | none | **REJECTED · 60/100** |
| OPS-106 | Launch customer referral campaign — public announcement 15 Dec | 1. `[Marketing] belum disetujui — copy landing page belum final, tunggu revisi.` 2. `[Marketing] acc, silakan lanjut. Copy final sudah oke.` | none | **READY · 100/100** (negation guard) |

Notes:
- Issue keys will differ on a fresh site (e.g. `KAN-1`); that's fine — update
  the spoken keys in `VIDEO-SCRIPT.md` or name the project `OPS` at creation.
- Descriptions: copy `descriptionText` from each fixture in `fixtures.mjs`;
  role detection reads summary + description + labels, so keep the keywords
  (vendor/budget/contract, invoice/payment, rekrut/gaji, PII/security,
  launch/campaign).
- Receipt IDs on the live site will differ from the offline demo (real
  author names/timestamps) — that's expected; determinism means re-running
  on the *same* ticket state reproduces the *same* receipt.
- Only OPS-101 + OPS-102 are required for the video; the rest are backup
  shots if time allows.
