# Deploy Signoff Sentinel — langkah persis (9 Des 2026)

Status VM: Forge CLI **16.1.0** terpasang di `~/.local/bin/forge`
(Node v24.22.1 memenuhi syarat Forge ≥24.22.1). Build lokal: `npm test`
14/14, deps terpasang (`package-lock.json` ada). `forge lint` CLI 16
wajib login dulu (terverifikasi: `Not logged in...`), jadi lint pertama
jalan di dalam script setelah token masuk. Quirk VM: `~/.config` chown
EPERM — script mengarahkan `XDG_CONFIG_HOME`/`XDG_DATA_HOME` ke
`~/workspace/.codegeist/` (chmod 700, di luar repo) dan mematikan
usage-analytics agar non-interactive tidak nyangkut prompt. Yang belum bisa dari VM: login Atlassian — butuh akun + API token
milik user sendiri. **Akun/token tidak dibuatkan atas nama user, dan token
tidak pernah ditempel di chat/log.**

## Langkah USER (sekali, ±10 menit, dari HP/PC sendiri)

1. **Akun Atlassian + site dev gratis** — buka
   https://go.atlassian.com/cloud-dev → daftar pakai email sendiri →
   buat site developer (Jira aktif otomatis). Catat URL site-nya
   (bentuk `namasite.atlassian.net`). Gratis, tanpa kartu, tanpa X.
   - Alternatif tanpa site manual: setelah login CLI, `forge install
     --demo-site` menyediakan demo site 90 hari. Site dev sendiri tetap
     lebih aman buat video + link juri (kontrol penuh, Rovo bisa dicek).
2. **API token scoped Forge** — buka
   https://id.atlassian.com/manage-profile/security/api-tokens →
   **Create API token with scopes** → nama `forge-codegeist` → expiry
   pilih sesudah 23 Des 2026 (mis. 3 bulan) → app: **Forge** →
   biarkan scope rekomendasi default → **Create token** → **Copy**.
   Token hanya tampil sekali.
3. **Serahkan token TANPA chat** — pilih salah satu, kabari Su yang mana:
   - **(A) Paling aman:** user setuju token disimpan file
     `~/workspace/codegeist-2026/.forge-token` (chmod 600, sudah masuk
     `.gitignore`, skrip deploy menolak bila izin bukan 600).
     Cara isi tanpa token lewat chat/log: Su siapkan perintah
     `read -s` di sesi terminal yang user tempel sendiri, atau user
     upload file token lewat lampiran lalu Su pindahkan + chmod 600 +
     hapus lampiran. Token tidak dicetak, tidak masuk log/memory.
   - **(B) Tanpa simpan:** tiap sesi deploy, token dimasukkan lewat
     `read -s FORGE_API_TOKEN` (tidak tampil di layar) lalu di-unset
     setelah selesai. Perlu user hadir tiap deploy.
   - Email Atlassian yang dipakai boleh disebut di chat (bukan rahasia).
4. Kabari Su: **"akun siap" + email Atlassian + URL site dev + pilihan A/B**.
   Sisanya Su kerjakan dari VM (di bawah). User tidak perlu install apa pun.

## Langkah Su dari VM (setelah langkah user)

```bash
export PATH="$HOME/.local/bin:$PATH"
cd ~/workspace/codegeist-2026
# Token dibaca dari file chmod 600 ke env, tidak pernah di-echo (set +x):
FORGE_EMAIL=<email user> ./scripts/forge-deploy.sh <namasite.atlassian.net>
```

Script itu berurutan: cek izin file token persis 600 → `forge whoami` →
`npm test` → `forge lint` → `forge register` (hanya bila `app.id` di
manifest masih placeholder) → `forge deploy -e development` →
`forge install -e development -s <site> -p Jira --confirm-scopes`.
Tanpa argumen site, script pakai `--demo-site`.

Lalu manual oleh Su:
1. Buka site dev → buat project `OPS` → seed issue OPS-101 + OPS-102
   persis `demo/SEED-ISSUES.md` (butuh 2 user Jira agar approver ≠
   reporter; undang email kedua milik user bila perlu — itu langkah user).
2. Verifikasi panel: OPS-101 READY 100/100, OPS-102 STALE 50/100;
   Rovo agent menjawab "Is OPS-102 actually approved?"; MCP tools
   terdaftar. Screenshot asli menggantikan `assets/mock-panel.png`.
3. `forge deploy -e production` → Developer Console → app → Distribution
   → enable sharing → salin **installation link** buat Devpost.
4. Rekam video per `VIDEO-SCRIPT.md` → YouTube publik → submit Devpost
   per `SUBMISSION.md` sebelum **23 Des 2026 03:00 WIB** (target 21 Des).

## Catatan keamanan token

- `forge login` menyimpan kredensial di
  `~/.local/share/Atlassian/Forge/credentials.json` (dir 0700, file 0600).
  Script ini sengaja memakai env `FORGE_EMAIL` + `FORGE_API_TOKEN` agar
  tidak ada salinan kedua; env di-unset saat script selesai (trap).
- Token scoped Forge saja — bukan password akun. Bisa dicabut kapan pun
  di halaman API tokens di atas; cabut setelah judging selesai.
- Jangan commit file token; `.gitignore` sudah menutup `.codegeist/`,
  `node_modules/`, `.forge/`.
