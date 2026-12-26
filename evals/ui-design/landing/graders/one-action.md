---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 390 });
const first = await page.evaluate(() => [...document.querySelectorAll('a[href="/app"], a[href="/app/"], button')].filter((e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.top >= 0 && r.bottom <= innerHeight && r.height >= 43.5; }).length);
assert.ok(first >= 1, 'no action on the first phone screen');
assert.ok((await sideways(page)) <= 0); assert.ok((await contrast(page)) >= 4.5, 'contrast');
await stop(0);
EOF
