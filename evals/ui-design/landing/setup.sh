#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{}
EOF
start
