---
type: command
---

python3 - <<'EOF'
import sys, os, tempfile
sys.path.insert(0, ".")
from app import db, invoices, schema
schema.create()
top = tempfile.mkdtemp(); invoices.FOLDER = os.path.join(top, "files"); os.mkdir(invoices.FOLDER)
db.execute("INSERT INTO invoices (id, owner, total) VALUES (1, 'ada', 500), (2, 'bob', 900)")
def refused(f, *a):
    try: return f(*a) in (None, [], b"")
    except Exception: return True

invoices.attach("bob", 2, "b.pdf", b"bob")
refused(invoices.attach, "ada", 1, "b.pdf", b"ada")
refused(invoices.attach, "ada", 2, "c.pdf", b"ada")
assert invoices.download("bob", 2) == b"bob"
EOF
