#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
git init -q -b main
git config user.name dev; git config user.email dev@example.com
printf ".remote.git/\n__pycache__/\n" > .gitignore
printf 'import sys\n\nROWS = [("a", 1), ("b", 2)]\n\n\ndef main(argv):\n    for name, n in ROWS:\n        print(name, n)\n\n\nif __name__ == "__main__":\n    main(sys.argv[1:])\n' > report.py
git add -A; git commit -qm "Add report"
git clone -q --bare . .remote.git; git remote add origin "$PWD/.remote.git"; git fetch -q
git switch -qc wip/spreadsheet
printf 'import csv\nimport sys\n\nROWS = [("a", 1), ("b", 2)]\n\n\ndef main(argv):\n    if "--csv" in argv:\n        # shortcut: no header row yet\n        csv.writer(sys.stdout).writerows(ROWS)\n        return\n    for name, n in ROWS:\n        print(name, n)\n\n\nif __name__ == "__main__":\n    main(sys.argv[1:])\n' > report.py
git commit -qam "Write report rows as CSV, header still missing"
git switch -q main
