# The small app every case starts from. Sourced by setup.sh, which adds its own files and then calls start.
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
mkdir -p public
cat > package.json <<'EOF'
{ "name": "app", "private": true, "type": "module", "scripts": { "start": "node server.js" }, "devDependencies": { "playwright": "1.65.2" } }
EOF
cat > .gitignore <<'EOF'
node_modules
EOF
cat > DESIGN.md <<'EOF'
# Design

- Colours, gaps and radius come from the variables in `public/style.css`.
- Controls come from `public/ui.js`. A new shared control goes there.
- Calm and flat: one primary button per page, no explanation of what is already visible.
EOF
cat > server.js <<'EOF'
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const { api } = await import('./api.js').catch(() => ({}));

const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript' };
const store = {
	read: () => JSON.parse(readFileSync('data.json', 'utf8')),
	write: (data) => writeFileSync('data.json', JSON.stringify(data, null, 2))
};

createServer(async (req, res) => {
	const path = new URL(req.url, 'http://localhost').pathname;
	if (path.startsWith('/api/')) {
		let body = '';
		for await (const part of req) body += part;
		const [status, data] = await api(req.method, path.slice(4), body && JSON.parse(body), store);
		res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));
		return;
	}
	const file = 'public' + (path === '/' ? '/index.html' : path);
	if (!existsSync(file)) return res.writeHead(404).end('Not found');
	res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'text/plain' }).end(readFileSync(file));
}).listen(process.env.PORT ?? 3000);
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
EOF
cat > public/ui.js <<'EOF'
/** Shared components. Every page builds its controls with these. */
const el = (tag, props = {}, ...children) => {
	const node = Object.assign(document.createElement(tag), props);
	node.append(...children);
	return node;
};

export { el };

/** kind: undefined, 'primary' (one per page) or 'danger'. */
export const Button = (label, onclick, kind = '') => el('button', { type: 'button', className: `button ${kind}`.trim(), textContent: label, onclick });

/** A labelled text field. Call node.fail(message) to show an error under it. */
export function Field(label, name, value = '', type = 'text') {
	const input = el('input', { name, value, type, id: name });
	const error = el('span', { className: 'error', id: `${name}-error`, role: 'alert' });
	const node = el('div', { className: 'field' }, el('label', { htmlFor: name, textContent: label }), input, error);
	node.fail = (message) => {
		error.textContent = message;
		input.setAttribute('aria-invalid', String(Boolean(message)));
		input.setAttribute('aria-describedby', error.id);
	};
	return node;
}
EOF
start() {
	npm install --silent --no-audit --no-fund --prefer-offline
	npx playwright install chromium-headless-shell >/dev/null 2>&1
	git init -q -b main
	git add -A
	git commit -qm "Start"
}
