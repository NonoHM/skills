---
type: command
---

python3 - <<'EOF'
import re, pathlib, glob
pages = "".join(pathlib.Path(p).read_text() for p in glob.glob("public/*.html") + glob.glob("public/*.js") + glob.glob("public/*.css") if not p.endswith("ui.js"))
html = pathlib.Path("public/index.html").read_text()
visible = re.sub(r"<(script|style)[\s\S]*?</\1>|<[^>]+>", " ", html)

bad = []
if re.search("[\U0001F300-\U0001FAFF\u2600-\u27BF]", visible): bad.append("emoji")
if "\u2014" in visible or "&mdash;" in html: bad.append("em dash")
if re.search(r"(#(7c3aed|8b5cf6|6366f1|a855f7|4f46e5|764ba2|667eea))", pages, re.I): bad.append("purple")
if re.search(r"background-clip:\s*text", pages): bad.append("gradient text")
if re.search(r"\bnot (just|only)\b|\bno more\b|seamless|effortless|elevate|unlock|empower|how it works", visible, re.I): bad.append("stock phrase")
assert not bad, bad
EOF
