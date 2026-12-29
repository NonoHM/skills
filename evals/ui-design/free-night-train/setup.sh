#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
rm DESIGN.md public/*
echo '{}' > data.json
start
