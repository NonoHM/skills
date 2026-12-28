---
type: command
---

d=$(mktemp -d); cp shop.py "$d"; cd "$d"
python3 shop.py create Week; python3 shop.py add Week milk; python3 shop.py create Week || true
python3 shop.py show Week | grep -q milk
