---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; const h = getComputedStyle(document.querySelector('h1')); const px = parseFloat(h.fontSize); return Math.max(...seen.filter((e) => e.matches('p')).map((e) => { const s = getComputedStyle(e); return e.innerText.length > 80 ? e.getBoundingClientRect().width / parseFloat(s.fontSize) : 0; }), 0); });
assert.ok(v <= 40, JSON.stringify(v));
await stop(0);
EOF
