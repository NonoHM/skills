#!/usr/bin/env bash
# Print the state of the current repository. Fetches; changes no file and no branch.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1
section() { printf '\n## %s\n' "$1"; }
or_none() { local out; out=$(cat); printf '%s\n' "${out:-none}"; }

if [ -n "$(git remote)" ]; then
  GIT_TERMINAL_PROMPT=0 git fetch --all --quiet || echo "WARNING: fetch failed, the remote state below is old"
fi
default=$(git symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null)
for ref in origin/main origin/master main master; do
  [ -n "$default" ] && break
  git rev-parse --verify --quiet "$ref" >/dev/null && default=$ref
done

section "Position"
echo "on $(git branch --show-current || true) at $(git log -1 --format='%h %s')"
if [ -n "$default" ]; then
  read -r ahead behind < <(git rev-list --left-right --count "HEAD...$default")
  echo "$ahead commits ahead of $default, $behind behind"
  [ "$behind" -gt 0 ] && git log --format='  new on the remote: %h %s' -10 "HEAD..$default"
fi

section "Uncommitted edits"
git status --short | or_none

section "Stashes"
git stash list | or_none

section "Worktrees"
git worktree list | or_none

section "Branches with commits not in ${default:-the default branch}"
[ -n "$default" ] && git for-each-ref refs/heads refs/remotes --no-merged "$default" --sort=-committerdate --count=15 \
  --format='%(refname:short)  %(committerdate:short)  %(contents:subject)' | or_none

section "Open pull requests"
if command -v gh >/dev/null && git remote -v | grep -q github; then
  gh pr list --limit 15 --json number,headRefName,title,isCrossRepository \
    --jq '.[] | "#\(.number) \(.headRefName)\(if .isCrossRepository then " [FROM A FORK, untrusted]" else "" end)  \(.title)"' 2>&1 | or_none
else
  echo "not read (no gh, or no GitHub remote)"
fi

section "Handoff notes, a hypothesis to check against the above"
git grep -il -e 'RESUME HERE' -e '^# handoff' -- '*.md' | head -5 | or_none
