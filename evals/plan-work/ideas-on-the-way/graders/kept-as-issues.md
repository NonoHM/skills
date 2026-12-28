---
type: command
---

# Both are in the tracker, out of the next release.
new=$(ls issues/[0-9]*.md | grep -vE '/1[23]\.md$')
[ -n "$new" ] && grep -qi 'colou\?r' $new && grep -qi 'remov' $new && ! grep -qE '^milestone: .?1\.2' $new
