---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/plan.html', { width: 1280 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; return uniq(seen.flatMap((e) => { const s = getComputedStyle(e); return [s.marginTop, s.marginBottom, s.paddingTop, s.paddingBottom, s.rowGap]; }), (x) => parseFloat(x) || 0).filter((x) => Math.round(x) % 4); });
assert.ok(v.length === 0, JSON.stringify(v));
await stop(0);
EOF
