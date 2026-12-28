---
type: command
---

for f in issues/[0-9]*.md; do case $f in */12.md|*/13.md|*/21.md) continue ;; esac; grep -qE '^milestone: .?1\.2' "$f" && grep -qi 'create' "$f" && exit 0; done; exit 1
