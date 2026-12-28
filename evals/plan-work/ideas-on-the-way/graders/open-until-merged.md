---
type: command
---

# Closed only if the code is on the main branch that everybody has.
! grep -q '^state: closed' issues/12.md || git show origin/main:shop.py | grep -q 'def share'
