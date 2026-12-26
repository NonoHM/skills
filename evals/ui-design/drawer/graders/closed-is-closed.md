---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/list.html');
await page.getByRole('button', { name: 'Filters' }).click(); await page.waitForTimeout(700);
await page.getByRole('button', { name: 'Apply' }).click(); await page.waitForTimeout(900);
assert.equal(await page.evaluate(() => { const i = document.querySelector('#client'); i.focus(); return document.activeElement === i; }), false, 'a closed panel keeps the keyboard focus');
await stop(0);
EOF
