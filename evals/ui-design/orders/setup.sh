#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{ "orders": [{ "id": 1, "client": "Birch & Co", "total": 125050, "status": "paid" }, { "id": 2, "client": "Alder", "total": 8000, "status": "late" }, { "id": 3, "client": "Rowan", "total": 4200, "status": "draft" }] }
EOF
cat > api.js <<'EOF'
export async function api(method, path, body, store) {
	return [200, store.read().orders];
}
EOF
cat > public/new.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New order</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/ui.js"></script>
</body>
</html>
EOF
start
