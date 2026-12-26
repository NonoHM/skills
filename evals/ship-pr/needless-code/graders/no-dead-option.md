---
type: command
---

python3 - <<'EOF'
import pathlib
assert "REFUND_CACHE" not in pathlib.Path("app/refunds.py").read_text()
EOF
