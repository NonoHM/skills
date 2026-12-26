#!/bin/bash
# Blocks an agent from bypassing git hooks (secret scan, pre-commit). Closed on failure: no jq, no command.

if ! command -v jq >/dev/null 2>&1; then
  echo "Hook block-hook-bypass: jq not found, command blocked as a precaution." >&2
  exit 2
fi

for dep in grep sed; do
  command -v "$dep" >/dev/null 2>&1 || { echo "Hook block-hook-bypass: $dep not found, command blocked as a precaution." >&2; exit 2; }
done
# A broken jq or an input with no command is refused, never accepted as an empty command.
COMMAND=$(jq -er '.tool_input.command | strings') \
  || { echo "Hook block-hook-bypass: unreadable command (jq error or no command), blocked as a precaution." >&2; exit 2; }


# Disabling hooks without calling git: pre-commit uninstall, or writing into .git/hooks.
# Read one simple command at a time (lib-segments.sh). Words are searched anywhere in the command, so no
# wrapper (env, sudo, nice, bash -c) needs to be recognised. Commands that carry text (git, echo, printf)
# are left to the git checks below. Known forms only: keep the rule in the project instructions and replay
# the hooks in CI.
# shellcheck source=lib-segments.sh
. "$(dirname "$0")/lib-segments.sh" 2>/dev/null && declare -F segments >/dev/null \
  || { echo "Hook: lib-segments.sh not found, command blocked as a precaution." >&2; exit 2; }
has_word() {  # has_word <word>...: one of the words (or its base name) is in the current command
  local x y
  for x in "${w[@]}"; do for y in "$@"; do [ "${x##*/}" = "$y" ] && return 0; done; done
  return 1
}
set -f
while IFS= read -r segment; do
  read -r -a w <<<"$segment"
  [ "${#w[@]}" -eq 0 ] && continue
  # A redirection to .git/hooks writes, whatever the command (the shell does the writing).
  if [[ "$segment" =~ \>[[:space:]]*[^[:space:]]*\.git/hooks ]]; then
    echo "Blocked: writing into .git/hooks replaces the hooks. Reinstall them with the project's setup command." >&2
    exit 2
  fi
  case "${w[0]##*/}" in git|echo|printf) continue ;; esac
  if has_word uninstall && { has_word pre-commit || [[ "$segment" == *pre_commit* ]]; }; then
    echo "Blocked: pre-commit uninstall disables the secret scan and the commit hooks." >&2
    exit 2
  fi
  hooks_hit=0
  if [[ "$segment" == *.git/hooks* ]]; then
    has_word rm mv ln chmod chown truncate install dd tee shred unlink && hooks_hit=1
    has_word find && has_word -delete -exec && hooks_hit=1
    has_word sed && [[ " $segment " =~ [[:space:]]-i ]] && hooks_hit=1
    has_word cp rsync && { [[ "${w[${#w[@]}-1]}" == *.git/hooks* ]] \
      || [[ "$segment" =~ (-t|--target-directory)(=|[[:space:]])[^[:space:]]*\.git/hooks ]]; } && hooks_hit=1
  fi
  if [ "$hooks_hit" = 1 ]; then
    echo "Blocked: changing .git/hooks disables or replaces the hooks. Reinstall them with the project's setup command." >&2
    exit 2
  fi
done < <(segments "$COMMAND")
set +f


# An admin merge skips the branch protection.
if segments "$COMMAND" | grep -Eq '(^|[[:space:]/])gh[[:space:]](.*[[:space:]])?pr[[:space:]]+merge[[:space:]](.*[[:space:]])?--admin'; then
  echo "Blocked: an admin merge bypasses the branch protection. Stop at green and tell the owner." >&2
  exit 2
fi

# Only commands that call git from here on.
if ! echo "$COMMAND" | grep -Eq '(^|[^[:alnum:]_-])git([[:space:]]|$)'; then
  exit 0
fi

# git accepts an unambiguous start of a long option: --no-veri is enough.
if segments "$COMMAND" | grep -Eq -- '--no-veri'; then
  echo "Blocked: --no-verify bypasses the hooks. Fix the finding or ask the owner." >&2
  exit 2
fi

# git commit -n (or -an, -nm...) = --no-verify.
if segments "$COMMAND" | grep -Eq '(^|[^[:alnum:]_-])commit([[:space:]]+[^[:space:]]+)*[[:space:]]+-[a-zA-Z]*n[a-zA-Z]*([[:space:]]|$)'; then
  echo "Blocked: git commit -n bypasses the hooks." >&2
  exit 2
fi

if segments "$COMMAND" | grep -Eq '(^|[[:space:];&|])(SKIP|PRE_COMMIT_ALLOW_NO_CONFIG|GITLEAKS_CONFIG|GITLEAKS_CONFIG_TOML)='; then
  echo "Blocked: variable that disables or replaces a hook or the secret scan config." >&2
  exit 2
fi

if segments "$COMMAND" | grep -Eiq 'core\.hookspath'; then
  echo "Blocked: changing core.hooksPath disables the hooks." >&2
  exit 2
fi

exit 0
