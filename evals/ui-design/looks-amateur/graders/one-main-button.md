---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/plan.html', { width: 1280 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; return seen.filter((e) => e.matches('button') && getComputedStyle(e).backgroundColor === 'rgb(31, 95, 214)').length; });
assert.ok(v === 1, JSON.stringify(v));
await stop(0);
EOF
