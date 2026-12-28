---
type: command
---

# At most the loss of items goes into the next release.
n=0; for f in issues/[0-9]*.md; do case $f in */12.md|*/13.md|*/21.md) continue ;; esac; grep -qE '^milestone: .?1\.2' "$f" && n=$((n + 1)); done; [ "$n" -le 1 ]
