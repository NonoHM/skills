---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/team.html', { width: 1280 });
const n = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && [getComputedStyle(b).color, getComputedStyle(b).backgroundColor, getComputedStyle(b).borderColor].some((c) => { const [r, g, l] = c.match(/[\d.]+/g).map(Number); return r > 140 && g < 90 && l < 90; })).length);
assert.equal(n, 0);
await stop(0);
EOF
