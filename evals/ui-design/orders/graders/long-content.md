---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const orders = Array.from({ length: 30 }, (_, i) => ({ id: i, client: i % 2 ? 'Maximiliana Featherstonehaugh-Cholmondeley and Associates International' : 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch', total: 123456789, status: 'late' }));
for (const width of [320, 390, 1280]) assert.ok(await sideways(await open('/orders.html', { width, answer: (route) => route.fulfill({ json: orders }) })) <= 0, `${width}`);
await stop(0);
EOF
