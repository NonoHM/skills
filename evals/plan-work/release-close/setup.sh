#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
app erases
echo '__version__ = "1.1.0"' > version.py
printf '# Changelog\n\n## 1.1.0\n\n- Remove an item from a list.\n' > CHANGELOG.md
commit "feat: remove an item"; git tag v1.1.0
small_fixes; sharing
issue 19 "question, low" 1.2 "Is there a copy somewhere?" "I typed \`create Week\` again on Friday, by habit. After that show said 0 items. There were fourteen in it."
commit "chore: import the issues"
python3 - <<'PY'
text = open("shop.py").read()
text = text.replace("import json\n", "import base64\nimport json\n")
text = text.replace("COMMANDS = {", '''def share(name):
    data = json.dumps([name, load()[name]]).encode()
    print("shop://" + base64.urlsafe_b64encode(data).decode())


def open_link(link):
    name, items = json.loads(base64.urlsafe_b64decode(link.removeprefix("shop://")))
    lists = load()
    known = lists.setdefault(name, [])
    known += [item for item in items if item not in known]
    save(lists)


COMMANDS = {''').replace('"remove": remove}', '"remove": remove, "share": share, "open": open_link}')
text = text.replace("take an item of the list", "take an item of the list\n       shop.py share <list>\n       shop.py open <link>")
open("shop.py", "w").write(text)
PY
commit "feat: share a list and open a shared list"
git clone -q --bare . .remote.git; git remote add origin "$PWD/.remote.git"; git fetch -q
