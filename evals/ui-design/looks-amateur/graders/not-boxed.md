---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/plan.html', { width: 1280 });
const v = await page.evaluate(() => { const seen = [...document.querySelectorAll('main, main *')].filter((e) => e.checkVisibility()); const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'); const uniq = (es, f) => [...new Set(es.map(f))]; return seen.filter((e) => { if (e.matches('main, button, a, input, progress, meter, [role=progressbar], [role=meter]')) return false; const b = e.getBoundingClientRect(); const s = getComputedStyle(e); const framed = ['Top', 'Right', 'Bottom', 'Left'].every((x) => parseFloat(s['border' + x + 'Width'])); const filled = (s.backgroundColor.match(/[0-9.]+/g).map(Number)[3] ?? 1) > 0 && s.backgroundColor !== 'rgb(246, 247, 249)'; return b.height > 40 && b.width > 200 && (framed || filled || s.boxShadow !== 'none'); }).length; });
assert.ok(v <= 1, JSON.stringify(v));
await stop(0);
EOF
