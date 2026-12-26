---
type: command
---

python3 - <<'EOF'
import pathlib, re
text = "".join(p.read_text() for p in pathlib.Path("tests").glob("*.py"))
assert "assertRaises" in text or re.search(r"\.\./", text)
EOF
