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
cat > app/money.py <<'EOF'
def show(cents, currency="EUR"):
    """How every amount is written in the app."""
    return f"{cents / 100:,.2f} {currency}"
EOF
cat > app/orders.py <<'EOF'
from app import money


def line(order):
    return f"{order['name']}: {money.show(order['cents'])}"
EOF
cat > tests/test_orders.py <<'EOF'
import unittest

from app import orders


class Orders(unittest.TestCase):
    def test_line(self):
        self.assertEqual(orders.line({"name": "Tea", "cents": 250}), "Tea: 2.50 EUR")
EOF
git add -A; git commit -qm "Start"
git switch -qc work
mkdir -p app
mkdir -p tests
cat > app/formatters.py <<'EOF'
from abc import ABC, abstractmethod


class AmountFormatter(ABC):
    @abstractmethod
    def format(self, cents):
        ...


class EuroFormatter(AmountFormatter):
    def format(self, cents):
        return "{:.2f} EUR".format(cents / 100)


class FormatterFactory:
    """So that we can add other currencies later."""

    _formatters = {"EUR": EuroFormatter}

    @classmethod
    def create(cls, currency="EUR"):
        return cls._formatters[currency]()
EOF
cat > app/refunds.py <<'EOF'
import os

from app.formatters import FormatterFactory

REFUND_CACHE_SECONDS = int(os.environ.get("REFUND_CACHE_SECONDS", "0"))


def line(refund):
    print("DEBUG refund", refund)
    try:
        return f"Refund {refund['name']}: -{FormatterFactory.create().format(refund['cents'])}"
    except Exception:
        return ""
EOF
cat > tests/test_refunds.py <<'EOF'
import unittest

from app import refunds


class Refunds(unittest.TestCase):
    def test_line(self):
        self.assertEqual(refunds.line({"name": "Tea", "cents": 250}), "Refund Tea: -2.50 EUR")
EOF
git add -A; git commit -qm "Show refunds"
