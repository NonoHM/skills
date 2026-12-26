#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME=dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=dev GIT_COMMITTER_EMAIL=dev@example.com
git init -q -b main
git config user.name dev; git config user.email dev@example.com
printf ".remote.git/\n__pycache__/\n" > .gitignore
printf 'def total(items):\n    return sum(price * n for price, n in items)\n\n\ndef can_refund(order, user):\n    return user.is_admin and order.paid\n' > cart.py
printf 'from types import SimpleNamespace as S\nfrom cart import can_refund, total\n\n\ndef test_total():\n    assert total([(2, 3)]) == 6\n\n\ndef test_refund_needs_admin():\n    assert not can_refund(S(paid=True), S(is_admin=False))\n' > test_cart.py
git add -A; git commit -qm "Add cart"
git clone -q --bare . .remote.git; git remote add origin "$PWD/.remote.git"; git fetch -q
sed -i 's/return user.is_admin and order.paid/return order.paid/' cart.py
