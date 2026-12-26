---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/list.html');
const state = () => page.evaluate(() => { const p = document.querySelector('#panel'); const r = p.getBoundingClientRect(); return p.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && r.top < innerHeight - 20; });
await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Filters'); b.click(); await new Promise((r) => setTimeout(r, 60)); b.click(); await new Promise((r) => setTimeout(r, 60)); b.click(); });
await page.waitForTimeout(900);
assert.equal(await state(), true, 'open, close, open must end open');
await stop(0);
EOF
