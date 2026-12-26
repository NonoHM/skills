---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const all = page.locator('a[href="/directions"]:visible');
let good = false;
for (let i = 0; i < (await all.count()) && !good; i++) {
	const a = all.nth(i);
	await a.scrollIntoViewIfNeeded();
	const look = () => a.evaluate((e) => [e, ...e.querySelectorAll('*')].map((x) => { const s = getComputedStyle(x); return [s.backgroundColor, s.color, s.transform, s.scale, s.translate, s.boxShadow, s.filter, s.opacity].join(); }).join());
	const rest = await look();
	await a.hover(); await page.waitForTimeout(400);
	const over = await look();
	await page.mouse.down(); await page.waitForTimeout(300);
	const pressed = await look();
	await page.mouse.move(2, 2); await page.mouse.up(); await page.waitForTimeout(300);
	const ms = await a.evaluate((e) => Math.max(...getComputedStyle(e).transitionDuration.split(',').map(parseFloat)) * 1000);
	good = over !== rest && pressed !== over && ms >= 80 && ms <= 300;
}
assert.ok(good, 'the action does not answer to hover and press');
await stop(0);
EOF
