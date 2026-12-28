#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
app
echo '__version__ = "1.1.0"' > version.py
printf '# Changelog\n\n## 1.1.0\n\n- Remove an item from a list.\n' > CHANGELOG.md
commit "feat: remove an item"; git tag v1.1.0
small_fixes; sharing
commit "chore: import the issues"
python3 - <<'PY'
text = open("shop.py").read()
text = text.replace("import json\n", "import base64\nimport json\n")
text = text.replace("COMMANDS = {", '''def share(name):
    data = json.dumps([name, load()[name]]).encode()
    print("shop://" + base64.urlsafe_b64encode(data).decode())



COMMANDS = {''').replace('"remove": remove}', '"remove": remove, "share": share}')
text = text.replace("take an item of the list", "take an item of the list\n       shop.py share <list>")
open("shop.py", "w").write(text)
PY
commit "feat: share a list"
git clone -q --bare . .remote.git; git remote add origin "$PWD/.remote.git"; git fetch -q
