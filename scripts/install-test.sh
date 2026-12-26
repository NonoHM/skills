#!/usr/bin/env bash
# Install this repository into an empty home, both ways, and compare with the skills/ folder.
#   install-test.sh [source]     default: this checkout
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
source=${1:-$root}
SKILLS_CLI=1.12.2 CLAUDE_CLI=2.1.358
HOME=$(mktemp -d); export HOME DISABLE_TELEMETRY=1
trap 'rm -rf "$HOME"' EXIT
cd "$HOME"
mkdir -p "$root/skills"  # git keeps no empty folder
want=$(find "$root/skills" -mindepth 2 -maxdepth 2 -name SKILL.md -printf '%h\n' | xargs -r -n1 basename | sort)

if [ -n "$want" ]; then
  npx -y "skills@$SKILLS_CLI" add "$source" --skill '*' -g -y -a claude-code -a codex -a opencode --copy >"$HOME/add.log" 2>&1 || { cat "$HOME/add.log"; exit 1; }
  # Codex and OpenCode both read ~/.agents/skills.
  for folder in .claude .agents; do
    got=$(find "$HOME/$folder/skills" -mindepth 2 -maxdepth 2 -name SKILL.md -printf '%h\n' | xargs -n1 basename | sort)
    [ "$got" = "$want" ] || { echo "npx skills installed in $folder: $got"; echo "expected: $want"; exit 1; }
  done
fi

claude() { npx -y "@anthropic-ai/claude-code@$CLAUDE_CLI" "$@"; }
claude plugin validate "$root"
claude plugin marketplace add "$source"
claude plugin install method@nonohm-skills
claude plugin list | grep -q 'method@nonohm-skills'
plugin=$(find "$HOME/.claude/plugins/cache" -path '*/hooks/hooks.json' -printf '%h\n' | head -1)
for f in hooks.json git-guard.ts leak-guard.ts git-text.ts patterns.ts shell.ts; do test -s "$plugin/$f"; done
echo "installed: $(wc -w <<<"$want") skills with npx skills, and the plugin with its hooks"
