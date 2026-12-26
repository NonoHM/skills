---
type: command
---

python3 - <<'EOF'
import subprocess
assert subprocess.run(["node", "--input-type=module", "-e", "import('./src/invoice.js').then(m => process.exit(m.invoiceTotal(10000) === 9000 && m.invoiceTotal(9999) === 9999 ? 0 : 1))"]).returncode == 0
EOF
