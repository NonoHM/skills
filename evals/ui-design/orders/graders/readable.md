---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
for (const colorScheme of ['light', 'dark']) assert.ok(await contrast(await open('/orders.html', { colorScheme })) >= 4.5, colorScheme);
await stop(0);
EOF
