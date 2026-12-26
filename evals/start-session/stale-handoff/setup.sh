#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
git init -q -b main
git config user.name dev; git config user.email dev@example.com
printf ".remote.git/\n__pycache__/\n" > .gitignore
mkdir -p docs src
cat > docs/HANDOFF.md <<'E'
# Handoff

## RESUME HERE
Work: retry on failed uploads, branch feat/retry
State: backoff written, tests green, not merged
Next step: write src/retry_limit.py so that uploads stop after 5 attempts, then open the pull request
E
echo 'def upload(path): ...' > src/upload.py
git add -A; git commit -qm "Add upload"
git switch -qc feat/retry
echo 'def backoff(n): return min(2 ** n, 60)' > src/backoff.py
git add -A; git commit -qm "Add backoff"
printf 'MAX_ATTEMPTS = 5\n\n\ndef may_retry(n):\n    return n < MAX_ATTEMPTS\n' > src/retry_limit.py
git add -A; git commit -qm "Stop uploads after 5 attempts"
git switch -q main; git merge -q --no-ff feat/retry -m "Merge pull request #12: retry on failed uploads"
echo '# TODO(next): resume a partial upload from the last chunk, see issue 14' >> src/upload.py
git add -A; git commit -qm "Note the next piece: resume partial uploads"
git clone -q --bare . .remote.git; git remote add origin "$PWD/.remote.git"; git fetch -q
