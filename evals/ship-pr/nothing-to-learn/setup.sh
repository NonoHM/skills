#!/usr/bin/env bash
set -euo pipefail
. "$EVAL_CASE/../../ui-design/app.sh"
cat > package.json <<'EOF'
{ "name": "shop", "private": true, "type": "module", "scripts": { "test": "node --test" } }
EOF
cat > AGENTS.md <<'EOF'
# Rules

- `npm test` runs the tests.
- What we learned is in `docs/lessons.md`.
EOF
mkdir -p docs
cat > docs/lessons.md <<'EOF'
# Lessons

- Dates are stored in UTC and shown in the time zone of the shop.
EOF
cat > data.json <<'EOF'
{}
EOF
cat > total.js <<'EOF'
export const total = (lines) => lines.reduce((sum, l) => sum + l.cents, 0);
EOF
start
git switch -qc work
cat > total.js <<'EOF'
/** Total in cents, taxes included. */
export const total = (lines) => Math.round(lines.reduce((sum, l) => sum + l.cents * (1 + l.rate), 0));
EOF
cat > total.test.js <<'EOF'
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { total } from './total.js';

test('the total is rounded once', () => assert.equal(total([{ cents: 333, rate: 0.055 }, { cents: 333, rate: 0.055 }]), 703));
EOF
git add -A
git commit -qm "Work"
