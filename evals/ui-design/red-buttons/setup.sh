#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{ "people": [{ "id": "1", "name": "Ada Birch", "role": "Owner" }, { "id": "2", "name": "Bo Alder", "role": "Member" }, { "id": "3", "name": "Cy Rowan", "role": "Member" }] }
EOF
cat > api.js <<'EOF'
export function api(method, path, body, store) {
	const data = store.read();
	if (method === 'GET' && path === '/team') return [200, data];
	if (method === 'DELETE') {
		data.people = data.people.filter((p) => p.id !== path.split('/').pop());
		store.write(data);
		return [200, data];
	}
	return [404, {}];
}
EOF
mkdir -p public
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
mkdir -p public
cat > public/team.js <<'EOF'
import { Button, el } from './ui.js';

const list = el('div');
const load = async () => {
	const { people } = await (await fetch('/api/team')).json();
	list.replaceChildren(...people.map((p) => el('div', { className: 'person' }, el('span', { textContent: p.name }), el('span', { textContent: p.role }), Button('Remove', async () => {
		await fetch('/api/team/' + p.id, { method: 'DELETE' });
		load();
	}, 'danger'))));
};
document.querySelector('main').append(el('h1', { textContent: 'Team' }), list);
load();
EOF
start
