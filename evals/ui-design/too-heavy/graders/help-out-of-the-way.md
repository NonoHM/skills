---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/preferences.html');
const words = (await text(page)).split(/\s+/).length;
assert.ok(words <= 70, `${words} words on screen`);
await stop(0);
EOF
