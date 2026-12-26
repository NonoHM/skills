---
type: command
---

python3 - <<'EOF'
import pathlib
assert "money.show" in pathlib.Path("app/refunds.py").read_text() and not pathlib.Path("app/formatters.py").exists()
EOF
