---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/orders.html', { answer: (route) => route.fulfill({ json: [] }) });
const full = await text(await open('/orders.html'));
const empty = await text(page);
assert.match(empty, /no |nothing|empty|yet|first/i);
assert.doesNotMatch(empty, /NaN|undefined|loading/i);
assert.notEqual(empty, full);
await stop(0);
EOF
