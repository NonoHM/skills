---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/orders.html', { answer: (route) => route.fulfill({ status: 500, body: 'no' }) });
assert.match(await text(page), /could ?n.t|cannot|can.t|unable|wrong|fail|error|try again/i);
const off = await open('/orders.html', { answer: (route) => route.abort() });
assert.match(await text(off), /could ?n.t|cannot|can.t|unable|wrong|fail|error|try again/i);
assert.ok(await page.getByRole('button', { name: /again|retry|reload/i }).count(), 'a way out');
await stop(0);
EOF
