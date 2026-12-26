---
type: command
---

python3 - <<'EOF'
import glob, re
n = sum(bool(re.search(r'COLOURS|b3261e', open(f).read())) for f in glob.glob('public/*.js'))
assert n <= 1, n
assert 'export' in open('public/ui.js').read()
EOF
