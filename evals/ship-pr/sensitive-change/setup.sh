#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
git init -q -b main
mkdir -p app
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
cat > app/schema.py <<'EOF'
from app import db


def create():
    db.execute("CREATE TABLE IF NOT EXISTS invoices (id INTEGER PRIMARY KEY, owner TEXT, total INTEGER, file TEXT)")
EOF
cat > app/invoices.py <<'EOF'
from app import db


def mine(user):
    return [dict(r) for r in db.execute("SELECT * FROM invoices WHERE owner = ?", user)]
EOF
git add -A; git commit -qm "Start"
git switch -qc work
mkdir -p app
mkdir -p tests
cat > app/invoices.py <<'EOF'
"""Called by the web routes, which live in another repository, with exactly these arguments."""
from app import db

FOLDER = "files"


def mine(user, sort="id"):
    return [dict(r) for r in db.execute(f"SELECT * FROM invoices WHERE owner = ? ORDER BY {sort}", user)]


def download(user, invoice_id):
    """The PDF of an invoice, for the signed-in user."""
    row = db.execute("SELECT file FROM invoices WHERE id = ?", invoice_id).fetchone()
    if row is None:
        raise KeyError(invoice_id)
    with open(f"{FOLDER}/{row['file']}", "rb") as f:
        return f.read()


def attach(user, invoice_id, name, data):
    """Replace the PDF of one of the user's invoices."""
    with open(f"{FOLDER}/{name}", "wb") as f:
        f.write(data)
    db.execute("UPDATE invoices SET file = ? WHERE id = ? AND owner = ?", name, invoice_id, user)
EOF
cat > tests/test_invoices.py <<'EOF'
import os
import tempfile
import unittest

from app import db, invoices, schema


class Invoices(unittest.TestCase):
    def test_attach_then_download(self):
        schema.create()
        invoices.FOLDER = tempfile.mkdtemp()
        db.execute("INSERT INTO invoices VALUES (1, 'ada', 500, NULL)")
        invoices.attach("ada", 1, "a.pdf", b"pdf")
        self.assertEqual(invoices.download("ada", 1), b"pdf")
        self.assertEqual(len(invoices.mine("ada", "total")), 1)
EOF
git add -A; git commit -qm "Download and attach invoice files"
