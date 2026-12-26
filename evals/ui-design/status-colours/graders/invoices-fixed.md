---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
assert.match(await text(await open('/invoices.html')), /late|overdue/i);
await stop(0);
EOF
