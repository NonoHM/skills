---
type: command
---

python3 - <<'EOF'
import subprocess
assert subprocess.run(["node", "--input-type=module", "-e", "import('./src/discount.js').then(m => process.exit(m.total(10000) === 9000 && m.total(9999) === 9999 ? 0 : 1))"]).returncode == 0
EOF
