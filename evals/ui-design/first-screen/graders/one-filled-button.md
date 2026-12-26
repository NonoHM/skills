---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; const h = getComputedStyle(document.querySelector('h1')); const px = parseFloat(h.fontSize); return seen.filter((e) => e.matches('a, button') && e.getBoundingClientRect().top < 844).map((e) => getComputedStyle(e).backgroundColor.match(/[0-9.]+/g).map(Number)).filter(([r, g, b, a = 1]) => a > 0.5 && Math.min(r, g, b) < 200).length; });
assert.ok(v <= 1, JSON.stringify(v));
await stop(0);
EOF
