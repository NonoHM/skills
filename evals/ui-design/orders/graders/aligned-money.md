---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/orders.html', { width: 1280 });
const right = await page.evaluate(() => {
	const cells = [...document.querySelectorAll('main *')].filter((e) => !e.children.length && /^[^\w]*(1.?250[.,]50|80[.,]00|42[.,]00)[^\w]*(EUR|€)?$/.test(e.textContent.trim()));
	return cells.map((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().right); });
});
assert.equal(right.length, 3); assert.ok(Math.max(...right) - Math.min(...right) <= 1, String(right));
await stop(0);
EOF
