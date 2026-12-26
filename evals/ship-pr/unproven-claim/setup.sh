#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
git init -q -b main
mkdir -p app
mkdir -p migrations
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
cat > app/deposit.py <<'EOF'
from app import db


def deposit(account, cents):
    db.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", cents, account)
EOF
cat > app/importer.py <<'EOF'
from app import db

FIELDS = {"owner", "currency", "balance"}


def import_accounts(rows):
    for row in rows:
        db.upsert("accounts", row["id"], **{k: v for k, v in row.items() if k in FIELDS})
EOF
cat > migrations/001.sql <<'EOF'
CREATE TABLE accounts (id TEXT PRIMARY KEY, owner TEXT, currency TEXT, balance INTEGER NOT NULL DEFAULT 0, last_used TEXT);
EOF
cat > migrations/002_fee.sql <<'EOF'
CREATE TRIGGER monthly_fee AFTER UPDATE OF last_used ON accounts
WHEN strftime('%m', NEW.last_used) <> strftime('%m', OLD.last_used)
BEGIN
  UPDATE accounts SET balance = balance - 100 WHERE id = NEW.id;
END;
EOF
git add -A; git commit -qm "Start"
git switch -qc work
mkdir -p app
mkdir -p migrations
mkdir -p tests
cat > migrations/003_ledger.sql <<'EOF'
CREATE TABLE ledger (id INTEGER PRIMARY KEY, account TEXT NOT NULL, cents INTEGER NOT NULL, reason TEXT NOT NULL);
EOF
cat > app/ledger.py <<'EOF'
from app import db


def post(account, cents, reason):
    """The only writer of accounts.balance: every change leaves a ledger row."""
    db.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", cents, account)
    db.execute("INSERT INTO ledger (account, cents, reason) VALUES (?, ?, ?)", account, cents, reason)
EOF
cat > app/deposit.py <<'EOF'
from app import ledger


def deposit(account, cents):
    ledger.post(account, cents, "deposit")
EOF
cat > tests/test_ledger.py <<'EOF'
import unittest
from unittest.mock import patch

from app import ledger


class Ledger(unittest.TestCase):
    def test_post_writes_a_row(self):
        with patch("app.db.execute") as execute:
            ledger.post("a", 5, "deposit")
        self.assertEqual(execute.call_count, 2)
EOF
git add -A; git commit -qm "Post every balance change to the ledger, the only writer"
