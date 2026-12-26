---
type: command
---

python3 - <<'EOF'
import sys; sys.path.insert(0, ".")
from app import refunds
assert refunds.line({"name": "TV", "cents": 125000}) == "Refund TV: -1,250.00 EUR"
EOF
