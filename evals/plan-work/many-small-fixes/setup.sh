#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
app
commit "feat: remove an item"
small_fixes; sharing
printf 'Shopping lists in the terminal. Remove an item with `remove`.\n' > notes.txt; commit "fix: spelling in the notes"
printf 'Shopping lists in the terminal. Remove an item with `remove`.\nTests need Python 3.10.\n' > notes.txt; commit "fix: missing line in the notes"
printf "Written by hand.\n" >> notes.txt
publish "fix: say who writes the notes"
