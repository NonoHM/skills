---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/list.html');
const b = page.getByRole('button', { name: 'Filters' });
const look = () => b.evaluate((e) => { const s = getComputedStyle(e); return [s.transform, s.scale, s.translate].join(); });
const rest = await look();
await b.hover(); await page.mouse.down(); await page.waitForTimeout(250);
assert.notEqual(await look(), rest);
await page.mouse.up();
await stop(0);
EOF
