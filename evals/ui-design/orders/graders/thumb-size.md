---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
assert.deepEqual(await small(await open('/orders.html')), []);
await stop(0);
EOF
