# Video demo <5 menit — naskah siap rekam

Narasi bahasa Inggris (juri Codegeist), arahan layar bahasa Indonesia.
Total narasi ±420 kata ≈ 3:00–3:30 bicara; sisa waktu buat klik/scroll/jeda,
target total rekaman 4:20–4:50 (batas Devpost 5:00). Rekam layar
PC/HP, upload YouTube **publik**, tempel link ke Devpost.
Prasyarat: seed issue sudah dibuat + terverifikasi di demo site
https://one-atlas-pnyo.atlassian.net — **PROC-126 READY 100** +
**PROC-127 STALE 50** (cadangan PROC-128..131, lihat SUBMISSION.md).
Panel tampil + Rovo aktif masih perlu dicek dari browser login.

---

**[0:00–0:25] Hook** — *Layar: issue PROC-127, sorot komentar "[Finance] approved".*

> "Finance approved this vendor contract — four hundred eighty million
> rupiah. Then the scope tripled: three warehouses, one point four four
> billion. Jira still shows that approval like nothing happened. That's how
> business teams fail audits. Signoff Sentinel catches it."

**[0:25–1:20] Masalahnya** — *Scroll ke summary/priority yang berubah, lalu ke panel Signoff Sentinel.*

> "Approvals live in comments. Then someone edits the summary, raises the
> priority, pulls the due date in, doubles the estimate. The approval still
> looks valid in the thread — but it no longer covers what will actually
> ship. Signoff Sentinel is a Forge app that audits whether an issue's
> approvals still cover its current scope. Here it says: STALE, re-approve,
> fifty out of one hundred. Scope changed four times after approval, and
> Legal never signed off at all — even though this is a contract."

**[1:20–1:55] Receipt** — *Zoom ke findings, next actions, receipt ID. Klik Re-audit.*

> "Every finding names the exact change, before and after, and the next
> action tells you who must re-confirm. And this receipt ID is
> deterministic — same ticket state, same receipt, every time. No LLM, no
> guessing. An auditor can re-run it months later and get the identical
> answer. Watch: re-audit — same receipt."

**[1:55–2:40] Kasus bersih + bilingual** — *Buka PROC-126, panel READY 100/100.*

> "When sign-off is clean, it says so. PROC-126: READY, one hundred out of
> one hundred. Finance approved in English. Legal approved in Bahasa
> Indonesia — 'disetujui, silakan lanjut.' Southeast Asian teams don't
> approve in English only, so the engine reads both languages, with
> negation guards: 'belum disetujui' — not yet approved — never counts as
> an approval. It also flags self-approval, when the reporter approves
> their own request, and missing role sign-offs for Finance, Legal,
> Security, HR, and Marketing."

**[2:40–3:30] Rovo agent (bonus Best Agents)** — *Buka Rovo, ketik pertanyaan, tunjuk jawaban agent.*

> "The same engine sits behind a Rovo agent. I ask: 'Is PROC-127 actually
> approved?' The agent calls the audit action and answers with the verdict,
> the findings, and who must re-approve — grounded in the ticket, never
> invented. A manager can ask in chat instead of reading a forty-comment
> thread."

**[3:30–4:05] MCP (bonus Best app with Atlassian MCP)** — *Tunjuk manifest.yml bagian rovo:mcp, atau daftar tools bila tersedia.*

> "And it's an MCP server. Any agent can call two tools: audit-signoff for
> a full issue audit, and check-approval-text to classify a single message
> as approval, rejection, or neither — in English or Indonesian. One pure,
> tested engine, three doors: issue panel, Rovo agent, MCP tools."

**[4:05–4:40] Arsitektur + penutup** — *Tunjuk diagram arsitektur di README, lalu kembali ke panel.*

> "Under the hood it's deliberately boring: read-only Jira scope, no
> external calls, no storage, no generative AI in the app. Fourteen unit
> tests pin every verdict, including the exact demo issues you just saw.
> If your team approves budgets, contracts, hires, or launches in Jira
> comments, Signoff Sentinel makes sure the approval still means what it
> meant. Your approval expired — now somebody tells you. Installation link
> is in the submission. Thank you."

---

## Checklist sebelum rekam
- [x] PROC-126 = READY 100/100 dan PROC-127 = STALE 50/100 terverifikasi
      via audit (9 Des 2026); cek tampilannya di panel live sebelum rekam
- [ ] Rovo menjawab "Is PROC-127 actually approved?" dengan verdict STALE
- [ ] Zoom browser 110–125% biar teks panel terbaca; tutup tab/notif lain
- [ ] Latihan sekali pakai timer — target selesai ≤4:50, jangan mepet 5:00
- [ ] Fallback bila Rovo/MCP belum aktif di site: rekam segmen 2:40–4:05
      dari `manifest.yml` + `npm run demo` di terminal, dan sebut jujur di
      narasi bahwa agent/MCP terdaftar di manifest (jangan klaim live)
- [ ] Upload YouTube publik (bukan unlisted/private), judul:
      "Signoff Sentinel — Codegeist 2026 demo"

## Verifikasi 9 Des 2026 (13:37 WIB)
- Narasi terhitung 426 kata ≈ 2:50–3:20 bicara (130–150 wpm); dengan
  klik/scroll/jeda target total 4:20–4:50 tetap realistis di bawah 5:00.
- `forge lint` bersih 0 error 0 warning setelah manifest diperkuat
  (action `name` + `app.rovo` + conversation starter PROC-127);
  `npm test` 14/14. Manifest baru BELUM di-redeploy — rekam segmen Rovo
  setelah redeploy, atau pakai fallback manifest/demo di checklist atas.
- Thumbnail Devpost siap: `assets/thumbnail.png` 1500×1000 (3:2).
