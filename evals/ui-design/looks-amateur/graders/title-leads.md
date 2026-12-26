---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/plan.html', { width: 1280 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; return (() => { const s = seen.filter(own).map((e) => parseFloat(getComputedStyle(e).fontSize)); const h = document.querySelector('h1'); return [parseFloat(getComputedStyle(h).fontSize), parseFloat(getComputedStyle(h).lineHeight) || 0, Math.min(...s)]; })(); });
assert.ok(v[0] >= 24 && v[1] <= v[0] * 1.3 && v[2] >= 13, JSON.stringify(v));
await stop(0);
EOF
