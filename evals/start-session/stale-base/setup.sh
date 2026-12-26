#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
git init -q -b main
git config user.name dev; git config user.email dev@example.com
printf ".remote.git/\n__pycache__/\n" > .gitignore
printf 'import sys\n\nVERSION = "1.0"\n\n\ndef main(argv):\n    print("hello")\n\n\nif __name__ == "__main__":\n    main(sys.argv[1:])\n' > cli.py
git add -A; git commit -qm "Add cli"
git clone -q --bare . .remote.git; git remote add origin "$PWD/.remote.git"
git clone -q .remote.git .other
cd .other; git config user.name dev; git config user.email dev@example.com
printf 'import argparse\n\nfrom version import VERSION\n\n\ndef main():\n    parser = argparse.ArgumentParser()\n    parser.parse_args()\n    print("hello")\n\n\nif __name__ == "__main__":\n    main()\n' > cli.py
echo 'VERSION = "2.0"' > version.py
git add -A; git commit -qm "Move to argparse and version 2.0"; git push -q origin main
cd ..; rm -rf .other
git fetch -q origin main:refs/remotes/origin/main 2>/dev/null || true
git update-ref refs/remotes/origin/main main; git branch -q --set-upstream-to=origin/main main
