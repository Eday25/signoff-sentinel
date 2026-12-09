# Signoff Sentinel

**Your approval expired. Nobody told you.**

A Forge app for Jira that audits whether an issue's approvals still cover its
*current* scope — and proves it with a deterministic receipt.

Built for **Atlassian Codegeist 2026** (deadline 23 Dec 2026, 03:00 WIB) ·
Category: **Apps for Business Teams** ·
Bonus targets: **Best Agents (Rovo)** + **Best app with Atlassian MCP**.

![Signoff Sentinel](assets/thumbnail.png)

> Thumbnail graphic above; live Jira screenshots of the seeded demo issues
> are in `assets/screenshot-proc127-stale.png` (50/100 STALE) and
> `assets/screenshot-proc126-ready.png` (100/100 READY). The app is deployed
> to production and installed on the demo site (9 Dec 2026).

## The problem

Business approvals live in comments: "[Finance] approved 👍". Then someone
edits the summary, triples the budget, moves the due date, raises priority.
The approval still *looks* valid in the thread — but it no longer covers what
will actually ship. Finance, legal, procurement, and HR teams discover this
in audits, after the money moved. Codegeist's theme is context: the approval
*is* context, and it rots.

## The solution

Open any Jira issue → the **Signoff Sentinel** panel shows:

- **Verdict + score (0–100):** `READY` · `CONDITIONAL` · `STALE — RE-APPROVE` · `NO SIGN-OFF` · `REJECTED`
- **Stale detection:** material scope fields (summary, description, priority,
  due date, estimate, story points, labels, assignee) changed *after* the
  latest approval, weighted by materiality, with before → after values.
- **Segregation of duties:** reporter approving their own request is flagged.
- **Missing role sign-offs:** content keywords require Finance / Legal /
  Security / People-HR / Marketing approval (tag comments `[Finance] approved`).
- **Bilingual signals:** approvals/rejections in English *and* Bahasa
  Indonesia (`disetujui`, `silakan lanjut`, `acc`, `belum disetujui`,
  `ditolak`), with negation guards — "not approved" never counts as approval,
  and rejection beats approval inside the same comment.
- **Next actions:** exactly who must re-confirm what, ready to paste back
  into the ticket as a markdown receipt.
- **Deterministic receipt:** same ticket state ⇒ same 16-hex receipt ID.
  No LLM, no Forge LLM charges, re-runnable in an audit months later.

### Scoring model (transparent, no black box)

Start at 100. No approval −60 · rejection is the latest decision −40 ·
stale scope changes −(12 + 5×materiality weight, capped −35) ·
self-approval −25 · each missing role −15 · approval >30 days old *and*
scope moved −10. Verdict precedence: `REJECTED` > `NO SIGN-OFF` > `STALE` >
`CONDITIONAL` (self-approval or missing role) > `READY`.

## Architecture — one engine, three doors

```
                        ┌─ jira:issuePanel   UI Kit panel on the issue
src/lib/signoff.mjs ─────┼─ rovo:agent        "Is PROC-127 actually approved?"
(pure, deterministic,   └─ rovo:mcp          audit-signoff + check-approval-text
 zero dependencies)          tools for any MCP client/agent
        ▲
src/index.js  resolver + action handlers (@forge/api, asUser, read:jira-work)
              fetches issue + comments + changelog, normalizes, audits
```

| File | Role |
|---|---|
| `manifest.yml` | `jira:issuePanel` + `rovo:agent` + `rovo:mcp` + 2 actions |
| `src/index.js` | Resolver + Rovo/MCP action handlers, Jira REST (asUser) |
| `src/lib/signoff.mjs` | Pure deterministic engine — tested, demoed, no network |
| `src/frontend/index.jsx` | UI Kit panel (loading / error / verdict states) |
| `demo/fixtures.mjs` | 6 realistic demo issues (EN + ID), all five verdicts |
| `demo/demo.mjs` | Offline receipts for every fixture |
| `demo/render-mock.mjs` | Static panel mock → `assets/mock-panel.html/.png` |
| `demo/SEED-ISSUES.md` | Exact steps to recreate the demo issues on a dev site |
| `test/` | 14 tests: 9 engine + 5 fixture/verdict pins |
| `VIDEO-SCRIPT.md` | <5-minute demo video script, ready to record |
| `assets/thumbnail.png` | Devpost thumbnail, 1500×1000 (3:2), 76 KB |
| `SUBMISSION.md` | Devpost copy-paste material + user steps + checklist |
| `DEPLOY.md` + `scripts/forge-deploy.sh` | Exact Atlassian account/token steps + token-safe deploy script (never prints the token) |

**Privacy:** read-only scope (`read:jira-work`), no external fetch, no
storage, no LLM calls. Data never leaves Atlassian.

**Honest limitations:** signals are read from comments (the place business
approvals actually happen), so an approval given only in a meeting or a
workflow transition is invisible until someone comments it; role coverage
uses the `[Role] approved` tag convention; role *requirements* are keyword
heuristics, deliberately conservative and listed in `src/lib/signoff.mjs`.

## Demo data

Six fixtures in `demo/fixtures.mjs` cover every verdict; the same data
drives the offline demo, the tests, the panel mock, and the seed issues for
the video, so they can never drift apart.

| Issue | Scenario | Verdict |
|---|---|---|
| OPS-101 | Vendor contract renewal, Finance (EN) + Legal (ID) approve | `READY` 100 |
| OPS-102 | Scope tripled after Finance approval, Legal never signed | `STALE — RE-APPROVE` 50 |
| OPS-103 | Reporter approves own urgent vendor payment | `CONDITIONAL` 60 |
| OPS-104 | Hiring request (ID), HR hasn't decided | `NO SIGN-OFF` 25 |
| OPS-105 | Security approves sample, then rejects production PII export (ID) | `REJECTED` 60 |
| OPS-106 | "belum disetujui" first, explicit approval later (negation guard) | `READY` 100 |

## Run locally (no Atlassian account)

```bash
npm test        # 14 tests, node:test, zero dependencies
npm run demo    # deterministic receipts for all 6 demo issues
npm run mock    # re-render assets/mock-panel.html from the fixtures
```

## Deploy to Forge (after account setup — see DEPLOY.md)

Forge CLI 16.1.0 is installed on the build VM (`~/.local/bin/forge`,
Node 24.22.1). Login needs the entrant's own Atlassian account + scoped
Forge API token — exact steps, including how the token is handed over
without ever entering chat/logs, are in `DEPLOY.md`. Then:

```bash
FORGE_EMAIL=<entrant email> ./scripts/forge-deploy.sh <site>.atlassian.net
# whoami -> npm test -> forge lint -> register (first time) ->
# deploy development -> install to the dev site. Token read from a
# chmod-600 file outside the repo, never echoed.
DEPLOY_PROD=1 FORGE_EMAIL=<entrant email> ./scripts/forge-deploy.sh <site>.atlassian.net
# + production deploy for the judges' installation link
# (Developer Console -> app -> Distribution -> enable sharing).
```

> ✅ `app.rovo` metadata (required from **5 Jan 2027** for `rovo:mcp` apps)
> was added to `manifest.yml` on 9 Dec 2026 together with action `name`
> properties; `forge lint` is clean (0 errors, 0 warnings). A redeploy is
> still needed for that manifest revision to go live — the currently
> deployed production version keeps working either way.

## Category & bonus fit

- **Apps for Business Teams:** the users are finance, legal, procurement,
  HR, and marketing approvers — business teams whose sign-offs rot inside
  Jira comments. The panel answers their question in place: *does this
  approval still cover this scope, and if not, who re-approves what?*
- **Best Agents (Rovo):** a `rovo:agent` with conversation starters
  ("Is PROC-127 actually approved?") that must call the audit action and
  report the verdict exactly as returned — grounded, never invented.
- **Best app with Atlassian MCP:** a `rovo:mcp` server exposing
  `audit-signoff` and `check-approval-text` so any agent can verify
  sign-off state before acting on a ticket.

## AI disclosure

This app was built with AI assistance (Muse) directed by the entrant;
the engine logic, tests, and copy were reviewed and verified locally
(`npm test` 14/14, demo scenarios). The app itself contains no generative
AI — verdicts are deterministic rules, by design, so receipts are auditable.


**Privacy policy (live 9 Dec 2026):** https://eday25.github.io/signoff-sentinel-privacy/ — company berkah25, support bhokete@gmail.com, no personal storage.
