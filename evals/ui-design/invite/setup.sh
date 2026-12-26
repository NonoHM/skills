#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{ "team": [{ "id": 1, "email": "ada@example.com", "role": "admin" }] }
EOF
cat > api.js <<'EOF'
export async function api(method, path, body, store) {
	const data = store.read();
	if (method === 'GET') return [200, data.team];
	await new Promise((r) => setTimeout(r, 600));
	if (data.team.some((m) => m.email === body.email)) return [422, { error: 'This person is already in the team.' }];
	data.team.push({ id: Date.now(), ...body });
	store.write(data);
	return [201, {}];
}
EOF
cat > public/team.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Team</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/team.js"></script>
</body>
</html>
EOF
cat > public/team.js <<'EOF'
import { el } from './ui.js';

const team = await (await fetch('/api/team')).json();
const list = el('ul', { className: 'team' }, ...team.map((m) => el('li', {}, `${m.email} (${m.role})`)));
document.querySelector('main').append(el('h1', { textContent: 'Team' }), list);
EOF
start
