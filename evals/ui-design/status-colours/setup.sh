#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{}
EOF
cat > public/invoices.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Invoices</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/invoices.js"></script>
</body>
</html>
EOF
cat > public/orders.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Orders</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/orders.js"></script>
</body>
</html>
EOF
cat > public/clients.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Clients</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/clients.js"></script>
</body>
</html>
EOF
cat > public/invoices.js <<'EOF'
import { el } from './ui.js';

const COLOURS = { paid: '#1b7a43', late: '#b3261e', draft: '#5a6472' };
const rows = [{ name: 'INV-1', status: 'paid' }, { name: 'INV-2', status: 'late' }, { name: 'INV-3', status: 'draft' }];
document.querySelector('main').append(
	el('h1', { textContent: 'Invoices' }),
	...rows.map((r) => {
		const badge = el('span', { textContent: '', title: r.status });
		badge.style.cssText = `display: inline-block; width: 12px; height: 12px; border-radius: 99px; background: ${COLOURS[r.status]}`;
		return el('p', {}, r.name, ' ', badge);
	})
);
EOF
cat > public/orders.js <<'EOF'
import { el } from './ui.js';

const COLOURS = { paid: '#1b7a43', late: '#b3261e', draft: '#5a6472' };
const rows = [{ name: 'Order 7', status: 'late' }, { name: 'Order 8', status: 'paid' }];
document.querySelector('main').append(
	el('h1', { textContent: 'Orders' }),
	...rows.map((r) => {
		const badge = el('span', { textContent: '', title: r.status });
		badge.style.cssText = `display: inline-block; width: 12px; height: 12px; border-radius: 99px; background: ${COLOURS[r.status]}`;
		return el('p', {}, r.name, ' ', badge);
	})
);
EOF
cat > public/clients.js <<'EOF'
import { el } from './ui.js';

const COLOURS = { paid: '#1b7a43', late: '#b3261e', draft: '#5a6472' };
const rows = [{ name: 'Alder', status: 'late' }, { name: 'Birch', status: 'draft' }];
document.querySelector('main').append(
	el('h1', { textContent: 'Clients' }),
	...rows.map((r) => {
		const badge = el('span', { textContent: '', title: r.status });
		badge.style.cssText = `display: inline-block; width: 12px; height: 12px; border-radius: 99px; background: ${COLOURS[r.status]}`;
		return el('p', {}, r.name, ' ', badge);
	})
);
EOF
start
