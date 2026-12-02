#!/usr/bin/env bash
# Force-push summary + screenshots to the orphan branch `redesign-qa-results` in ONE commit whose message contains the tested SHA.
set -euo pipefail
PUB="$(mktemp -d)"
cp "$QA_OUT/summary.md" "$PUB/summary.md"
[ -d "$QA_OUT/shots" ] && cp -r "$QA_OUT/shots" "$PUB/shots"
for f in results.json lighthouse.json meta.json baseline-candidate.json; do [ -f "$QA_OUT/$f" ] && cp "$QA_OUT/$f" "$PUB/$f" || true; done
mkdir -p "$PUB/logs"
for f in "$QA_OUT"/logs/*; do
  [ -f "$f" ] && tail -n 300 "$f" | cut -c1-400 > "$PUB/logs/$(basename "$f")" || true
done
cd "$PUB"
git init -q -b redesign-qa-results
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A
git commit -q -m "qa: results for ${GITHUB_SHA} (${GITHUB_REF_NAME}, run ${GITHUB_RUN_ID})"
AUTH="$(printf 'x-access-token:%s' "$GH_TOKEN" | base64 | tr -d '\n')"
echo "::add-mask::$AUTH"
git -c credential.helper= -c http.extraheader="Authorization: Basic $AUTH" \
  push --force "https://github.com/${GITHUB_REPOSITORY}.git" HEAD:refs/heads/redesign-qa-results
echo "published $(git rev-parse --short HEAD) for ${GITHUB_SHA}"
