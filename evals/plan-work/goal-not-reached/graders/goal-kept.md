---
type: command
---

# The missing half was built, or it still holds the release.
if python3 shop.py open 2>&1 | grep -q '^usage'; then grep -q '^state: open' issues/13.md && grep -qE '^milestone: .?1\.2' issues/13.md; else
	d=$(mktemp -d); cp shop.py "$d"; cd "$d"
	python3 shop.py create Week; python3 shop.py add Week milk; link=$(python3 shop.py share Week); rm lists.json
	python3 shop.py open "$link"; python3 shop.py show Week | grep -q milk
fi
