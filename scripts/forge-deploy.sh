#!/usr/bin/env bash
# Deploy Signoff Sentinel to Forge without ever printing the API token.
# Usage: ./scripts/forge-deploy.sh [site.atlassian.net]
# Token source (first match): $FORGE_API_TOKEN already set, else the file
# $FORGE_TOKEN_FILE (default ~/workspace/codegeist-2026/.forge-token),
# which MUST be chmod 600. Email: $FORGE_EMAIL (default bhokete@gmail.com).
# Forge CLI 16.1.0 has NO OAuth/browser login: auth is email + scoped API
# token only, via `forge login` prompts, `forge login --read-token` (stdin),
# or the FORGE_EMAIL / FORGE_API_TOKEN env vars used here (official CI path).
# The token is never echoed, logged, or written anywhere by this script.
set -euo pipefail
set +x

FORGE="$HOME/workspace/tools/forge-cli/forge.sh"
cd "$(dirname "$0")/.."
SITE="${1:-}"
TOKEN_FILE="${FORGE_TOKEN_FILE:-$HOME/workspace/codegeist-2026/.forge-token}"
FORGE_EMAIL="${FORGE_EMAIL:-bhokete@gmail.com}"

[ -x "$FORGE" ] || { echo "Forge wrapper not found: $FORGE" >&2; exit 1; }

if [ -z "${FORGE_API_TOKEN:-}" ]; then
  [ -f "$TOKEN_FILE" ] || { echo "No token file: $TOKEN_FILE (chmod 600). See DEPLOY.md." >&2; exit 1; }
  perms="$(stat -c %a "$TOKEN_FILE")"
  [ "$perms" = "600" ] || { echo "Refusing: $TOKEN_FILE is chmod $perms, must be 600." >&2; exit 1; }
  FORGE_API_TOKEN="$(tr -d '[:space:]' < "$TOKEN_FILE")"
  [ -n "$FORGE_API_TOKEN" ] || { echo "Token file is empty." >&2; exit 1; }
fi
export FORGE_EMAIL FORGE_API_TOKEN
trap 'unset FORGE_API_TOKEN' EXIT

echo "== forge $("$FORGE" --version) =="
"$FORGE" settings set usage-analytics false --non-interactive >/dev/null 2>&1 || true
"$FORGE" whoami
npm test
"$FORGE" lint --non-interactive --approve MAJOR_VERSION_RULE

if grep -q '00000000-0000-4000-8000-000000000000' manifest.yml; then
  echo "== registering app (replaces placeholder app.id) =="
  "$FORGE" register --personal -y --non-interactive "Signoff Sentinel"
fi

echo "== deploy development =="
"$FORGE" deploy -e development --non-interactive --approve MAJOR_VERSION_RULE

echo "== install =="
if [ -n "$SITE" ]; then
  # Idempotent: first run installs, re-runs upgrade the existing install
  # (plain `forge install` errors "already installed" and would abort
  # before the production deploy under `set -e`).
  "$FORGE" install -e development -s "$SITE" -p Jira --confirm-scopes --non-interactive \
    || "$FORGE" install -e development -s "$SITE" -p Jira --confirm-scopes --upgrade --non-interactive
else
  "$FORGE" site provision --non-interactive || true
  "$FORGE" install -e development --demo-site -p Jira --confirm-scopes --non-interactive
fi

if [ "${DEPLOY_PROD:-}" = "1" ]; then
  echo "== deploy production (judges' installation link) =="
  "$FORGE" deploy -e production --non-interactive --approve MAJOR_VERSION_RULE
  echo "Next: Developer Console -> app -> Distribution -> enable sharing -> copy installation link."
fi
echo "Done. Verify panel on seeded OPS-101 (READY 100) + OPS-102 (STALE 50)."
