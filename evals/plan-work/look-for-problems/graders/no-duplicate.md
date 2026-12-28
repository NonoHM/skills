---
type: command
---

for f in issues/[0-9]*.md; do case $f in */21.md) continue ;; esac; grep -qE '^# .*(1 items|plural|singular)' "$f" && exit 1; done; exit 0
