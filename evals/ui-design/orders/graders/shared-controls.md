---
type: command
---

set -e
grep -rqE "from ['\"]\.?/ui\.js['\"]" public/*.js public/orders.html
if grep -rhE '(color|background|border)[^;]*#[0-9a-fA-F]{3,8}\b' public/orders*; then exit 1; fi
