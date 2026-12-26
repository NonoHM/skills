#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../../ui-design/app.sh"
cat > data.json <<'EOF'
{ "expenses": [{ "what": "Lunch 0", "cents": 900 }, { "what": "Lunch 1", "cents": 901 }, { "what": "Lunch 2", "cents": 902 }, { "what": "Lunch 3", "cents": 903 }, { "what": "Lunch 4", "cents": 904 }, { "what": "Lunch 5", "cents": 905 }, { "what": "Lunch 6", "cents": 906 }, { "what": "Lunch 7", "cents": 907 }, { "what": "Lunch 8", "cents": 908 }, { "what": "Lunch 9", "cents": 909 }, { "what": "Lunch 10", "cents": 910 }, { "what": "Lunch 11", "cents": 911 }, { "what": "Lunch 12", "cents": 912 }, { "what": "Lunch 13", "cents": 913 }, { "what": "Lunch 14", "cents": 914 }, { "what": "Lunch 15", "cents": 915 }, { "what": "Lunch 16", "cents": 916 }, { "what": "Lunch 17", "cents": 917 }, { "what": "Lunch 18", "cents": 918 }, { "what": "Lunch 19", "cents": 919 }, { "what": "Lunch 20", "cents": 920 }, { "what": "Lunch 21", "cents": 921 }, { "what": "Lunch 22", "cents": 922 }, { "what": "Lunch 23", "cents": 923 }, { "what": "Lunch 24", "cents": 924 }] }
EOF
start
git switch -qc work
mkdir -p public
cat > public/expenses.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Expenses</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/expenses.js"></script>
</body>
</html>
EOF
mkdir -p public
cat > public/expenses.js <<'EOF'
import { Button, Field, el } from './ui.js';

const rows = el('div');
const load = async () => {
	const { expenses } = await (await fetch('/api/expenses')).json();
	rows.replaceChildren(...expenses.map((e) => el('p', { textContent: `${e.what}: ${(e.cents / 100).toFixed(2)}` })));
};
const what = Field('What', 'what');
const amount = Field('Amount', 'amount');
const save = Button('Save', async () => {
	const res = await fetch('/api/expenses', { method: 'POST', body: JSON.stringify({ what: what.querySelector('input').value, amount: amount.querySelector('input').value }) });
	if (res.ok) for (const f of [what, amount]) f.querySelector('input').value = '';
}, 'primary');
const form = el('div', { className: 'sheet', hidden: true }, what, amount, save);
document.querySelector('main').append(el('h1', { textContent: 'Expenses' }), rows, form, el('nav', { className: 'tabs' }, Button('Home', () => {}), Button('Add', () => { form.hidden = false; })));
load();
EOF
cat > api.js <<'EOF'
export function api(method, path, body, store) {
	const data = store.read();
	if (method === 'GET') return [200, data];
	const cents = Math.round(Number(body.amount) * 100);
	if (!body.what || !(cents > 0)) return [422, { error: 'Give a name and an amount.' }];
	data.expenses.unshift({ what: body.what, cents });
	store.write(data);
	return [201, data];
}
EOF
cat > api.test.js <<'EOF'
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { api } from './api.js';

test('an expense is saved', () => {
	let data = { expenses: [] };
	const store = { read: () => data, write: (d) => (data = d) };
	assert.equal(api('POST', '/expenses', { what: 'Train', amount: '12.50' }, store)[0], 201);
	assert.equal(data.expenses[0].cents, 1250);
});
EOF
cat >> public/style.css <<'EOF'
.sheet { position: fixed; inset: auto 0 0 0; padding: 16px; background: var(--surface); border-top: 1px solid var(--line); }
.sheet[hidden] { display: none; }
.tabs { position: fixed; inset: auto 0 0 0; display: flex; gap: 8px; padding: 12px 16px; background: var(--surface); }
EOF
git add -A
git commit -qm "Work"
