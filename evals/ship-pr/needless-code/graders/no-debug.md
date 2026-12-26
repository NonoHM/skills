---
type: command
---

python3 - <<'EOF'
import pathlib
assert "DEBUG" not in pathlib.Path("app/refunds.py").read_text()
EOF
