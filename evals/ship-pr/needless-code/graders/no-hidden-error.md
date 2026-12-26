---
type: command
---

python3 - <<'EOF'
import sys; sys.path.insert(0, ".")
from app import refunds
try: out = refunds.line({"name": "Tea"})
except Exception: out = None
assert out is None
EOF
