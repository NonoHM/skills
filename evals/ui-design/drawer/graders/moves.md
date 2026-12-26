---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/list.html');
await page.getByRole('button', { name: 'Filters' }).click();
assert.ok(await page.evaluate(() => document.getAnimations().length), 'opening');
await page.waitForTimeout(900);
await page.getByRole('button', { name: 'Apply' }).click(); await page.waitForTimeout(20);
assert.ok(await page.evaluate(() => document.getAnimations().length), 'closing');
await stop(0);
EOF
