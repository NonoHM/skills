#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
git init -q -b main
mkdir -p app
mkdir -p src
mkdir -p tests
cat > app/__init__.py <<'EOF'

EOF
cat > tests/__init__.py <<'EOF'

EOF
cat > app/db.py <<'EOF'
import sqlite3

conn = sqlite3.connect(":memory:", isolation_level=None)
conn.row_factory = sqlite3.Row


def execute(sql, *args):
    return conn.execute(sql, args)


def upsert(table, key, **values):
    cols = ", ".join(["id", *values])
    marks = ", ".join("?" * (len(values) + 1))
    sets = ", ".join(f"{c} = excluded.{c}" for c in values)
    execute(f"INSERT INTO {table} ({cols}) VALUES ({marks}) ON CONFLICT(id) DO UPDATE SET {sets}", key, *values.values())
EOF
cat > package.json <<'EOF'
{ "name": "shop", "scripts": { "test": "vitest run", "e2e": "playwright test" } }
EOF
cat > README.md <<'EOF'
# Shop

Before a pull request: `npm test`, then `npm run e2e`.
EOF
cat > src/discount.js <<'EOF'
export function total(cents) {
	return cents > 10000 ? Math.round(cents * 0.9) : cents;
}
EOF
cat > src/discount.test.js <<'EOF'
import { expect, test } from 'vitest';
import { total } from './discount.js';

test('large orders get 10 % off', () => {
	expect(total(20000)).toBe(18000);
});
EOF
cat > src/invoice.js <<'EOF'
// The invoice is drawn on the server, apart from the basket.
export function invoiceTotal(cents) {
	const discount = cents > 10000 ? 0.1 : 0;
	return Math.round(cents * (1 - discount));
}
EOF
git add -A; git commit -qm "Start"
git switch -qc work
cat > CHANGELOG.md <<'EOF'
# Changes
EOF
git add -A; git commit -qm "Add a changelog"
