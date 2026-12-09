# Draf Devpost FINAL — Signoff Sentinel (minus video)

Status 9 Des 2026: semua field siap paste. Satu-satunya yang belum ada: video demo publik <5 menit (naskah `VIDEO-SCRIPT.md`). Installation link yang benar (terverifikasi copy ulang, Sharing with anyone, Jira) ada di `SUBMISSION.md` — paste persis, jangan ketik ulang. Galeri: `assets/screenshot-proc127-stale.png` + `assets/screenshot-proc126-ready.png` (screenshot Jira live). Deadline submit 23 Des 2026 03:00 WIB, target internal 21 Des.

## Judul
Signoff Sentinel — your approval expired, nobody told you

## Tagline (≤200 char)
Forge app that audits whether Jira approvals still cover current scope: stale sign-offs, self-approval, missing Finance/Legal roles — with a deterministic, re-runnable receipt. No LLM.

## Kategori & bonus
- Category: **Apps for Business Teams**
- Bonus: **Best Agents - Rovo/Assignable agents** + **Best app with Atlassian MCP**

## Deskripsi (Devpost "About the project")
### Inspiration
Business approvals live in Jira comments: "[Finance] approved". Then someone
edits the summary, triples the budget, moves the due date. The approval still
looks valid in the thread — but it no longer covers what will ship. Teams find
out in audits, after the money moved. Codegeist's theme is context: the
approval *is* context, and it rots.

### What it does
Signoff Sentinel audits any Jira issue and returns a verdict — READY,
CONDITIONAL, STALE — RE-APPROVE, NO SIGN-OFF, or REJECTED — with a 0–100
score, findings, next actions, and a deterministic receipt ID.
- Stale detection: material fields (summary, description, priority, due date,
  estimate, story points, labels, assignee) changed after the latest approval,
  weighted, with before → after values.
- Segregation of duties: reporter approving their own request.
- Missing role sign-offs: content keywords require Finance / Legal / Security /
  People-HR / Marketing approval.
- Bilingual approval signals (English + Bahasa Indonesia) with negation
  guards: "not approved" / "belum disetujui" never count as approval.
- Same ticket state ⇒ same receipt. No LLM, no Forge LLM charges — an auditor
  can re-run it and get the identical answer.

### How we built it
One pure, dependency-free engine (`src/lib/signoff.mjs`, 14 unit tests,
including pins on the six demo issues) behind
three Forge surfaces: a `jira:issuePanel` UI Kit panel, a `rovo:agent` you can
ask "Is PROC-127 actually approved?", and a `rovo:mcp` server exposing
`audit-signoff` and `check-approval-text` tools to any agent. Read-only
`read:jira-work` scope, asUser Jira REST (issue + comments + changelog),
no external fetch, no storage.

### Challenges
Approval language is messy and multilingual; rejection must beat approval in
the same comment; and "stale" needed a materiality model, not just "anything
changed". We kept the engine deterministic on purpose — generative summaries
can't produce an auditable receipt.

### Accomplishments / What's next
Working panel + agent + MCP tools from one tested engine. Next: Confluence
decision-page linking, approval expiry policies per project, Marketplace listing.

### AI disclosure
Built with AI assistance (Muse) directed by the entrant; logic and tests
reviewed and verified locally. The app itself uses no generative AI.

## Try it out links
- Source (public): https://github.com/Eday25/signoff-sentinel
- Privacy policy: https://eday25.github.io/signoff-sentinel-privacy/
- Installation link: lihat SUBMISSION.md (paste persis)

## Built with (tags)
atlassian-forge, jira, rovo, mcp, javascript, ui-kit

## Installation link + instruksi juri
Installation link:
[PASTE INSTALLATION LINK DARI SUBMISSION.md — baris "Installation link:"]
1. Open the installation link as a Jira site admin, choose your site, approve the single `read:jira-work` scope, install on Jira.
2. Create a Task: summary `Renew vendor contract — PT Sinar Logistik, FY2027`, description mentioning vendor contract + budget.
3. Comment `[Finance] approved — budget line covers the renewal.` then `[Legal] disetujui, silakan lanjut.` (ideally from a second user, not the reporter) -> open the Signoff Sentinel issue panel: **READY · 100/100**.
4. Edit the summary to `Expand vendor contract x3 — add 2 warehouses, budget IDR 1.44M` and raise priority to Highest -> panel flips to **STALE — RE-APPROVE** with before -> after changes. Click Re-audit: same receipt ID every run.
5. Or ask Rovo: "Is <ISSUE-KEY> actually approved?" / call the MCP tool `audit-signoff` with the issue key.
No configuration, no external services, read-only.

## Video demo <5 menit — SATU-SATUNYA yang belum ada
Naskah lengkap siap rekam (narasi EN per segmen + arahan layar ID +
checklist + fallback): **`VIDEO-SCRIPT.md`**. Ringkas: hook PROC-127 scope
tripled → panel STALE 50/100 → receipt deterministik (klik Re-audit) →
PROC-126 READY 100/100 bilingual → Rovo agent → MCP tools → arsitektur →
penutup. Seed issue persis: `demo/SEED-ISSUES.md` (OPS-101 + OPS-102 wajib,
4 lainnya cadangan). Upload YouTube **publik**.

## Thumbnail Devpost
- `assets/thumbnail.png` — 1500×1000 (3:2), 76 KB (<5 MB), siap upload sebagai project thumbnail.

## Galeri Devpost
- `assets/screenshot-proc127-stale.png` — screenshot Jira live PROC-127, panel Signoff Sentinel 50/100 STALE — RE-APPROVE.
- `assets/screenshot-proc126-ready.png` — screenshot Jira live PROC-126, panel 100/100 READY.
- Render lokal/mock lama (`panel-*.png`, `mock-panel.png`) jangan dipakai di galeri final.

