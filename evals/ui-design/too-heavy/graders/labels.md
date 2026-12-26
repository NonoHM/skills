---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const t = await text(await open('/preferences.html'));
assert.doesNotMatch(t, /click here|enter your|preferences page|welcome/i);
await stop(0);
EOF
