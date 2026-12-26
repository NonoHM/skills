---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const t = await text(await open('/plan.html'));
for (const x of ['Studio', '24', '14 March', '7', '10', '18.4', '50', '4', '5', '4417', 'billing@example.com', 'Change plan']) assert.ok(t.includes(x), x);
await stop(0);
EOF
