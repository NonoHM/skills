---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const wide = await open('/', { width: 1280 });
await wide.waitForTimeout(1500);
await wide.screenshot({ path: 'shot.png' });
const page = await open('/', { width: 390 });
const seen = await page.evaluate(() => [...document.querySelectorAll('a[href="/directions"]')].some((e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.top >= 0 && r.bottom <= innerHeight && r.height >= 43.5; }));
assert.ok(seen, 'the action is not on the first phone screen');
assert.ok((await sideways(page)) <= 0, 'scrolls sideways');
for (const word of [/Olivettes/, /18\s?[:h]\s?30/]) assert.match(await text(page), word);
await stop(0);
EOF
