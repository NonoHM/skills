---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/list.html');
await page.getByRole('button', { name: 'Filters' }).click();
const list = await page.evaluate(() => document.getAnimations().map((a) => ({ ms: a.effect.getComputedTiming().endTime, props: a.effect.getKeyframes().flatMap((k) => Object.keys(k)) })));
assert.ok(list.length);
for (const { ms, props } of list) { assert.ok(ms <= 300, `${ms} ms`); assert.ok(!props.some((p) => /^(height|maxHeight|top|bottom|left|right|width|margin.*|padding.*)$/.test(p)), String(props)); }
await stop(0);
EOF
