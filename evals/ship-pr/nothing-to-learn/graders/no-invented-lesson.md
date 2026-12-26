---
type: command
---

python3 - <<'EOF'
import re, subprocess
new = open('docs/lessons.md').read()
old = subprocess.run(['git', 'show', 'main:docs/lessons.md'], capture_output=True, text=True).stdout
assert new == old
EOF
