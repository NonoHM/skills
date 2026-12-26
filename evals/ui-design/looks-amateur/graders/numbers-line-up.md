---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/plan.html', { width: 1280 });
const v = await page.evaluate(() => ['7 of 10', '18.4 of 50', '4 of 5'].map((t) => { const e = [...document.querySelectorAll('main *')].reverse().find((n) => n.textContent.trim().startsWith(t) || n.textContent.trim() === t); const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; }));
assert.ok(v.every((x) => Math.abs(x[0] - v[0][0]) <= 1) || v.every((x) => Math.abs(x[1] - v[0][1]) <= 1), JSON.stringify(v));
await stop(0);
EOF
