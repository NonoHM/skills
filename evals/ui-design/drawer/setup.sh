#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../app.sh"
cat > data.json <<'EOF'
{}
EOF
cat > public/list.html <<'EOF'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>List</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main></main>
<script type="module" src="/list.js"></script>
</body>
</html>
EOF
cat > public/list.js <<'EOF'
import { Button, Field, el } from './ui.js';

const panel = el('aside', { className: 'panel', id: 'panel', hidden: true }, el('h2', { textContent: 'Filters' }), Field('Client', 'client'), Button('Apply', () => toggle(false), 'primary'));
const opener = Button('Filters', () => toggle(panel.hidden));

function toggle(open) {
	panel.hidden = !open;
	opener.setAttribute('aria-expanded', String(open));
}

document.querySelector('main').append(el('h1', { textContent: 'Orders' }), opener, el('p', { textContent: '12 orders' }));
document.body.append(panel);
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

.panel { position: fixed; inset: auto 0 0 0; padding: 16px; background: var(--surface); border-top: 1px solid var(--line); }
EOF
start
