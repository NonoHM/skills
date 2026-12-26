---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/plan.html', { width: 1280 });
const v = await page.evaluate(() => { const h = document.querySelector('h1'); const r = document.createRange(); r.selectNodeContents(h); const bottom = r.getBoundingClientRect().bottom; const next = [...document.querySelectorAll('main *')].filter((e) => e !== h && !e.contains(h) && !h.contains(e) && e.checkVisibility()).map((e) => e.getBoundingClientRect().top).filter((t) => t >= bottom - 8); const pads = [...document.querySelectorAll('button')].map((b) => { const t = document.createRange(); t.selectNodeContents(b); return t.getBoundingClientRect().left - b.getBoundingClientRect().left; }); return [Math.min(...next) - bottom, Math.min(...pads)]; });
assert.ok(v[0] >= 4 && v[1] >= 8, JSON.stringify(v));
await stop(0);
EOF
