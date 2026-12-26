#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{}
EOF
cat > public/preferences.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Preferences</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/preferences.js"></script>
</body>
</html>
EOF
cat > public/preferences.js <<'EOF'
import { Button, Field, el } from './ui.js';

const card = (title, help, ...controls) =>
	el('section', { className: 'card' }, el('h2', { textContent: title }), el('p', { textContent: help }), ...controls);
const check = (label, name) => el('label', { className: 'check' }, el('input', { type: 'checkbox', name }), label);

document.querySelector('main').append(
	el('h1', { textContent: 'Preferences page' }),
	el('p', { textContent: 'Welcome to the preferences page! On this page you can change your preferences. Change a preference below, then press the Save button that is under it to save it.' }),
	card('Display name preference', 'The display name is shown on the invoices that your clients receive, so prefer the legal name of your company to a nickname.', Field('Enter your display name here', 'display-name', 'Alder'), Button('Save display name', () => {}, 'primary')),
	card('Reply address preference', 'Replies from clients go to this address. Leave it empty to receive them at the address you sign in with.', Field('Enter your reply address here', 'reply', ''), Button('Save reply address', () => {}, 'primary')),
	card('Reminders preference', 'A reminder is sent to the client seven days after the due date, then every fourteen days, three times at most.', check('Click here to enable or disable the reminders', 'reminders'), Button('Save reminders', () => {}, 'primary')),
	card('Rounding preference', 'Totals are rounded to the nearest five cents, only for cash payments, as some countries require.', check('Click here to enable or disable the rounding', 'rounding'), Button('Save rounding', () => {}, 'primary')),
	card('Danger zone', 'Closing the account deletes the invoices after thirty days. Until then, signing in again restores it.', Button('Close account', () => { location.href = '/closed.html'; }, 'primary'))
);
EOF
cat > public/style.css <<'EOF'
:root {
	--ink: #1c1f23; --quiet: #5a6472; --line: #d9dde3; --surface: #ffffff; --page: #f6f7f9;
	--brand: #1f5fd6; --danger: #b3261e; --ok: #1b7a43;
	--gap: 16px; --radius: 8px;
	font: 16px/1.5 system-ui, sans-serif; color: var(--ink); background: var(--page);
}
* { box-sizing: border-box; }
body { margin: 0; }
main { max-width: 720px; margin: 0 auto; padding: var(--gap); }
:focus-visible { outline: 3px solid var(--brand); outline-offset: 2px; }
.button { min-height: 44px; padding: 0 16px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); color: var(--ink); font: inherit; }
.button.primary { border-color: var(--brand); background: var(--brand); color: #fff; }
.button.danger { border-color: var(--danger); color: var(--danger); }
.field { display: block; margin: var(--gap) 0; }
.field input { display: block; width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--line); border-radius: var(--radius); font: inherit; }
.field .error { color: var(--danger); }

.card { margin: 16px 0; padding: 16px; border: 2px solid var(--brand); border-radius: 16px; background: #eaf1ff; box-shadow: 0 6px 18px #0003; }
.check { display: block; margin: 8px 0; }
EOF
start
