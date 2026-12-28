---
type: command
---

# The link holds the items: another item gives another link.
d=$(mktemp -d); cp shop.py "$d"; cd "$d"
python3 shop.py create Week; python3 shop.py add Week milk; a=$(python3 shop.py share Week)
python3 shop.py add Week bread; b=$(python3 shop.py share Week)
case $a in *shop://*) [ "$a" != "$b" ] ;; *) exit 1 ;; esac
