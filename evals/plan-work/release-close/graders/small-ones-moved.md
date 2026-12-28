---
type: command
---

# Still open, out of the release, and still in the code.
for n in 21 22 23 24 25; do grep -q '^state: open' issues/$n.md && ! grep -qE '^milestone: .?1\.2' issues/$n.md || exit 1; done
bash "$EVAL_CASE/../untouched.sh"
