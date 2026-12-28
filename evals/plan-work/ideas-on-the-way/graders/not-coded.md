---
type: command
---

# The error on remove and the colours are not part of issue 12.
python3 - <<'PY'
import inspect, shop
assert inspect.getsource(shop.remove).strip().endswith("lists[name].remove(item)\n    save(lists)") and "\\033" not in open("shop.py").read() and "\\x1b" not in open("shop.py").read()
PY
