---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; const h = getComputedStyle(document.querySelector('h1')); const px = parseFloat(h.fontSize); return seen.filter((e) => { if (e.matches('main, button, a, input, pre, code, table, figure') || e.closest('pre, table, figure') || e.querySelector('pre, table')) return false; const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.height > 60 && b.width > 150 && b.width < 1000 && ['Top', 'Right', 'Bottom', 'Left'].every((x) => parseFloat(s['border' + x + 'Width'])); }).length; });
assert.ok(v === 0, JSON.stringify(v));
await stop(0);
EOF
