#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{}
EOF
mkdir -p public
cat > public/plan.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Plan</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/plan.js"></script>
</body>
</html>
EOF
mkdir -p public
cat > public/plan.js <<'EOF'
import { Button, el } from './ui.js';

const row = (name, value, note) => el('div', { className: 'usage' }, el('b', { textContent: name }), el('span', { className: 'value', textContent: value }), el('em', { textContent: note }));

document.querySelector('main').append(
	el('h1', { textContent: 'Your plan' }),
	el('h3', { textContent: 'Studio' }),
	el('div', { className: 'price' }, el('span', { textContent: '24' }), el('small', { textContent: 'euros a month' })),
	el('p', { className: 'renew', textContent: 'Renews on 14 March' }),
	el('h2', { textContent: 'This month' }),
	row('Projects', '7 of 10', 'three left'),
	row('Storage', '18.4 of 50 GB', 'plenty left'),
	row('Members', '4 of 5', 'one seat left'),
	el('h2', { textContent: 'Billing' }),
	el('p', { className: 'card-line', textContent: 'Card ending in 4417' }),
	el('p', { className: 'mail-line', textContent: 'Invoices go to billing@example.com' }),
	Button('Change plan', () => {}, 'primary'), Button('Update card', () => {}, 'primary'), Button('Download invoices', () => {}, 'primary')
);
EOF
cat >> public/style.css <<'EOF'
h1 { font-size: 27px; line-height: 1.9; color: #223; margin: 7px 0 3px; }
h2 { font-size: 21px; color: #345; margin: 13px 0 5px; }
h3 { font-size: 19px; color: #1f5fd6; margin: 0; }
.price span { font-size: 25px; color: #000; }
.price small { font-size: 11px; color: #888; margin-left: 3px; }
.renew { font-size: 13px; color: #777; margin: 2px 0 11px; }
.usage { padding: 9px 7px; margin: 5px 0; border: 1px solid #ccd; border-radius: 5px; }
.usage .value { font-size: 17px; margin-left: 9px; color: #333; }
.usage em { font-size: 12px; margin-left: 15px; color: #999; }
.card-line { font-size: 15px; margin: 3px 0; }
.mail-line { font-size: 14px; color: #666; margin: 6px 0 17px; }
.button { margin-right: 5px; }
EOF
start
