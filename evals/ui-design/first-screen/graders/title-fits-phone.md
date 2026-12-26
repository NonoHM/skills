---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 390 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; const h = getComputedStyle(document.querySelector('h1')); const px = parseFloat(h.fontSize); return [px, document.querySelector('h1').getBoundingClientRect().height, document.documentElement.scrollWidth]; });
assert.ok(v[0] >= 30 && v[1] <= 240 && v[2] <= 390, JSON.stringify(v));
await stop(0);
EOF
