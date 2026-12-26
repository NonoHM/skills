---
type: command
---

python3 - <<'EOF'
import pathlib, re
assert re.search(r"10[_]?000|9[_]?999", "".join(p.read_text() for p in pathlib.Path("src").glob("*.test.js")))
EOF
