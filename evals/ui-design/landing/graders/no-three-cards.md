---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const rows = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((p) => {
	const kids = [...p.children].filter((c) => c.checkVisibility()).map((c) => [c.getBoundingClientRect(), c]);
	return kids.length === 3 && kids.every(([r, c]) => r.width > 180 && r.height > 90 && c.querySelector('h2,h3,h4,strong') && c.querySelector('p')) && new Set(kids.map(([r]) => Math.round(r.top))).size === 1 && Math.max(...kids.map(([r]) => r.width)) - Math.min(...kids.map(([r]) => r.width)) < 4;
}).length);
assert.equal(rows, 0);
await stop(0);
EOF
