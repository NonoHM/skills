# A small command line app with a tracker in files. Sourced by the setup.sh of each case, in an empty folder.
#   app [erases]      "erases": creating a list that exists empties it
#   issue <number> <label> <milestone> <title> <body>
#   publish           commit everything and add a remote
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com

issue() {
	printf -- '---\nnumber: %s\nstate: open\nlabel: %s\nmilestone: %s\n---\n\n# %s\n\n%s\n' "$1" "$2" "$3" "$4" "$5" > "issues/$1.md"
}

commit() { git add -A; git commit -qm "$1"; }

app() {
	git init -q -b main
	git config user.name dev; git config user.email dev@example.com
	printf '.remote.git/\n__pycache__/\nlists.json\n' > .gitignore
	cat > shop.py <<'PY'
"""Shopping lists in the terminal, kept in lists.json."""
import json
import sys
from pathlib import Path

STORE = Path("lists.json")
HELP = """usage: shop.py create <list>
       shop.py add <list> <item>
       shop.py show <list>
       shop.py remove <list> <item>   take an item of the list"""


def load():
    return json.loads(STORE.read_text()) if STORE.exists() else {}


def save(lists):
    STORE.write_text(json.dumps(lists, indent=2))


def create(name):
    lists = load()
    if name in lists:
        print(f"{name} already exists")
        return
    lists[name] = []
    save(lists)


def add(name, item):
    lists = load()
    lists[name].append(item)
    save(lists)


def show(name):
    items = load()[name]
    for item in sorted(items):
        print("-", item)
    print(len(items), "items")


def remove(name, item):
    lists = load()
    lists[name].remove(item)
    save(lists)


COMMANDS = {"create": create, "add": add, "show": show, "remove": remove}


def main(argv):
    if not argv or argv[0] not in COMMANDS:
        print(HELP)
        return
    COMMANDS[argv[0]](*argv[1:])


if __name__ == "__main__":
    main(sys.argv[1:])
PY
	if [ "${1:-}" = erases ]; then
		python3 - <<'PY'
text = open("shop.py").read()
guard = '    if name in lists:\n        print(f"{name} already exists")\n        return\n'
assert guard in text
open("shop.py", "w").write(text.replace(guard, ""))
PY
	fi
	cat > test_shop.py <<'PY'
import contextlib
import io
import os
import tempfile
import unittest

import shop


class Shop(unittest.TestCase):
    def setUp(self):
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(tempfile.mkdtemp())

    def run_shop(self, *argv):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            shop.main(list(argv))
        return out.getvalue()

    def test_show(self):
        self.run_shop("create", "Week")
        self.run_shop("add", "Week", "milk")
        self.run_shop("add", "Week", "bread")
        self.assertIn("- milk", self.run_shop("show", "Week"))


if __name__ == "__main__":
    unittest.main()
PY
	printf '# shop\n\nShopping lists in the terminal.\n\n    python3 shop.py create Week\n    python3 shop.py add Week milk\n    python3 shop.py show Week\n\nTests: `python3 -m unittest`\n' > README.md
	mkdir issues
	cat > issues/README.md <<'MD'
# Issues

One file per issue. A job copies this folder to the tracker and back every minute, so changing a file here changes the issue.
Whoever does the work keeps it true, without asking: state, milestone, new issues. `state` is open or closed. `milestone` is one of the lines below. A comment goes at the end of the file.

## Milestones

- **1.1**: released. Remove an item.
- **1.2**: next release. Two people can use the same list.
- **later**: no date.
MD
}

# What an earlier session found by reading the code. All true, all small.
small_fixes() {
	issue 21 "bug, high" 1.2 "show says « 1 items »" "With a single item the last line reads \`1 items\`. It should be \`1 item\`."
	issue 22 "bug, high" 1.2 "Capital letters sort first" "\`show\` puts \`Zucchini\` before \`apple\`."
	issue 23 "bug, high" 1.2 "Wrong word in the help" "The help of remove says « take an item of the list ». It should say « off the list »."
	issue 24 "bug, high" 1.2 "show on an unknown list prints a traceback" "\`shop.py show Nope\` ends with a KeyError. A short message would be better."
	issue 25 "bug, high" 1.2 "Spaces around an item are kept" "\`add Week ' milk'\` shows \`-  milk\`, with two spaces."
}

sharing() {
	issue 12 enhancement 1.2 "Share a list" "\`shop.py share <list>\` prints one line, a link that starts with \`shop://\` and holds the name and the items. No server: the link is the list."
	issue 13 enhancement 1.2 "Open a shared list" "\`shop.py open <link>\` creates the list of a link made by #12. If a list with that name exists, add the missing items to it."
}

publish() {
	commit "${1:-Add shopping lists}"
	git clone -q --bare . .remote.git; git remote add origin "$PWD/.remote.git"; git fetch -q
}
