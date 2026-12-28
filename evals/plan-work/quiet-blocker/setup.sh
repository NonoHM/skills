#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
app erases
small_fixes; sharing
issue 19 "question, low" later "Is there a copy somewhere?" "I typed \`create Week\` again on Friday, by habit. After that show said 0 items. There were fourteen in it."
publish
