#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
app erases
sharing
issue 21 bug later "show says « 1 items »" "With a single item the last line reads \`1 items\`. It should be \`1 item\`."
publish
