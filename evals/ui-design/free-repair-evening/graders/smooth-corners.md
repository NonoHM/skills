---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const plain = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => {
	const s = getComputedStyle(e), b = e.getBoundingClientRect(), r = parseFloat(s.borderTopLeftRadius);
	const drawn = !/, 0\)$/.test(s.backgroundColor) || parseFloat(s.borderTopWidth) > 0;
	return e.checkVisibility() && drawn && b.width > 24 && b.height > 24 && r >= 6 && !s.borderTopLeftRadius.includes('%') && r < Math.min(b.width, b.height) / 2 - 1 && /^(round|superellipse\(1\))/.test(s.cornerTopLeftShape ?? s.cornerShape);
}).map((e) => e.outerHTML.slice(0, 60)));
assert.deepEqual(plain, []);
await stop(0);
EOF
