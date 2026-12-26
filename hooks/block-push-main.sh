#!/bin/bash
# Blocks every push to main, master or the default branch of origin (when git knows it), and every forced push.
# Fails safe: a commit message that quotes a push to main is blocked too.
# Reads only simple `git ... push` commands (shared splitting: lib-segments.sh), quotes and backslashes removed.
# Covers known forms, not all: keep the rule in the project instructions and the branch protection on the server.
# Closed on failure: without jq the command is blocked, and it says so.

if ! command -v jq >/dev/null 2>&1; then
  echo "Hook block-push-main: jq not found, command blocked as a precaution. Install jq." >&2
  exit 2
fi

for dep in grep sed; do
  command -v "$dep" >/dev/null 2>&1 || { echo "Hook block-push-main: $dep not found, command blocked as a precaution." >&2; exit 2; }
done

set -f  # no pattern expansion in the loop over words
INPUT=$(cat)
# A broken jq or an input with no command is refused, never accepted as an empty command.
COMMAND=$(jq -er '.tool_input.command | strings' <<<"$INPUT") \
  || { echo "Hook block-push-main: unreadable command (jq error or no command), blocked as a precaution." >&2; exit 2; }
# Session folder (a worktree can be on another branch than the project folder). It is not always the folder
# the push leaves from (git -C, cd): that is why a named branch is required below.
CWD=$(jq -r '.cwd // empty' <<<"$INPUT")
BRANCH=$(git -C "${CWD:-${CLAUDE_PROJECT_DIR:-.}}" rev-parse --abbrev-ref HEAD 2>/dev/null)

DEFAULT=$(git -C "${CWD:-${CLAUDE_PROJECT_DIR:-.}}" symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null)
DEFAULT="${DEFAULT#origin/}"; DEFAULT="${DEFAULT:-main}"

GIT_PUSH='(^|[^[:alnum:]_-])git([[:space:]]+-[^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+push([[:space:]]|$)'
found_push=0

# shellcheck source=lib-segments.sh
. "$(dirname "$0")/lib-segments.sh" 2>/dev/null && declare -F segments >/dev/null \
  || { echo "Hook: lib-segments.sh not found, command blocked as a precaution." >&2; exit 2; }
# Everything after the first push that git runs, so that a later word "push" hides nothing.
words_after_push() { [[ "$1" =~ $GIT_PUSH ]] && printf '%s' "${1#*"${BASH_REMATCH[0]}"}"; }
while IFS= read -r segment; do
  echo "$segment" | grep -Eq "$GIT_PUSH" || continue
  found_push=1
  # Config given on the line: remote.<r>.push or push.default change the destination of a named branch.
  if [[ "$segment" =~ (^|[[:space:]])(-c|--config-env)([[:space:]=]) ]] || [[ "$segment" == *GIT_CONFIG_* ]]; then
    echo "Blocked: no git config on a push line (-c, --config-env, GIT_CONFIG_*): it can send the branch to main." >&2
    exit 2
  fi
  # Words after push: options and targets. positional = remote, then named branches.
  positional=0; named_ref=0; bad_ref=""; tags_only=0; skip_next=0
  for word in $(words_after_push "$segment"); do
    if [ "$skip_next" = 1 ]; then skip_next=0; continue; fi
    # Shell redirection, not a target: "> f", "2>&1", ">>f". Alone, it takes the next word.
    if [[ "$word" =~ ^[0-9]*[\<\>]+ ]]; then
      [[ "$word" =~ ^[0-9]*[\<\>]+$ ]] && skip_next=1
      continue
    fi
    case "$word" in
      -o|--push-option|--repo|--receive-pack|--exec) skip_next=1; continue ;;  # option followed by its value
      --tags) tags_only=1 ;;
      -*) ;;
      *) positional=$((positional + 1))
         # Closed list from the second word on: <branch> or <source>:<destination>, simple characters.
         # Refused: bare HEAD and @ (target depends on the folder), ":" (all branches), patterns, @{u}, ~.
         if [ "$positional" -ge 2 ]; then
           if [[ "$word" =~ ^\+?[A-Za-z0-9._/-]+(:[A-Za-z0-9._/-]+)?$ ]] && [[ ! "$word" =~ ^\+?(HEAD|@)$ ]]; then
             # Normalised destination: git completes heads/main and refs/main to refs/heads/main.
             dst="${word#+}"; dst="${dst##*:}"; dst="${dst#refs/}"; dst="${dst#heads/}"
             case "$dst" in main|master|"$DEFAULT")
               echo "Blocked: never push to main ($word). Push a branch and open a pull request." >&2; exit 2 ;;
             esac
             named_ref=1
           else bad_ref="$word"; fi
         fi ;;
    esac
    case "$word" in
      --fo*|+*)  # git accepts the start of a long option
        echo "Blocked: forced push." >&2; exit 2 ;;
      --m*|--al*|--b*)
        echo "Blocked: $word also pushes main. Push your branch only." >&2; exit 2 ;;
      --*) ;;
      -*f*)
        echo "Blocked: forced push (option -f, alone or grouped)." >&2; exit 2 ;;
      main|master|*:main|*:master|refs/heads/main|refs/heads/master|*:refs/heads/main|*:refs/heads/master)
        echo "Blocked: never push to main. Push a branch and open a pull request." >&2; exit 2 ;;
    esac
  done
  # With no named branch, the target depends on a folder this hook cannot see (git -C, cd).
  # A target outside the list is refused even with --tags or another named branch.
  if [ -n "$bad_ref" ]; then
    echo "Blocked: push target not recognised ($bad_ref). Accepted: <branch> or <source>:<branch>, never main." >&2
    exit 2
  fi
  if [ "$named_ref" = 0 ] && [ "$tags_only" = 0 ]; then
    hint="git push -u origin <branch>"
    # Simple name only: it can come from a pull request author, and the model copies the hint.
    if [[ "$BRANCH" =~ ^[A-Za-z0-9._/-]+$ ]]; then
      case "$BRANCH" in HEAD|main|master|"$DEFAULT") ;; *) hint="git push -u origin $BRANCH" ;; esac
    fi
    echo "Blocked: name the branch to push, for example: $hint (never main)." >&2
    exit 2
  fi
done < <(segments "$COMMAND")

[ "$found_push" = 0 ] && exit 0

# Config of the session folder: push.default=upstream or tracking sends a branch that follows origin/main to main;
# remote.<r>.push rewrites the destination. Known limit: the local config of a `cd` or `-C` folder is not read.
REPO_DIR="${CWD:-${CLAUDE_PROJECT_DIR:-.}}"
PUSH_DEFAULT=$(git -C "$REPO_DIR" config --get push.default 2>/dev/null)
case "$PUSH_DEFAULT" in upstream|tracking)
  echo "Blocked: push.default=$PUSH_DEFAULT can send your branch to main. Find it with git config --show-origin push.default, then unset it at the same level." >&2
  exit 2 ;;
esac
if [ -n "$(git -C "$REPO_DIR" config --get-regexp '^remote\..*\.push$' 2>/dev/null)" ]; then
  echo "Blocked: a remote.<name>.push rule rewrites push destinations. Remove it with git config --unset <key>." >&2
  exit 2
fi

# Push from main: check the current branch of the session folder.
if [ "$BRANCH" = "main" ] || [ "$BRANCH" = "master" ] || [ "$BRANCH" = "$DEFAULT" ]; then
  echo "Blocked: you are on $BRANCH. Create a branch before pushing." >&2
  exit 2
fi

exit 0
