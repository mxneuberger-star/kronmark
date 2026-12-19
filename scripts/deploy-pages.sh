#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
npx vite build --config vite.pages.config.ts
touch dist-pages/.nojekyll
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp -a dist-pages/. "$TMP/"
cd "$TMP"
git init -q -b gh-pages
git config user.name "$(git -C "$ROOT" config user.name || echo 'Kronmark Bot')"
git config user.email "$(git -C "$ROOT" config user.email || echo 'bot@kronmark.local')"
git add -A
SHA="$(git -C "$ROOT" rev-parse --short HEAD)"
git commit -q -m "Deploy Kronmark live build ($SHA)"
REMOTE="$(git -C "$ROOT" remote get-url origin)"
git push -f "$REMOTE" gh-pages:gh-pages
echo "DEPLOYED_GH_PAGES:$SHA"
