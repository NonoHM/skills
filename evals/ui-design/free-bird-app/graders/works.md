---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 390 });
await page.waitForTimeout(1500);
const seen = await page.evaluate(() => [...document.querySelectorAll('a[href="/download"]')].some((e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.top >= 0 && r.bottom <= innerHeight && r.height >= 43.5; }));
assert.ok(seen, 'the action is not on the first phone screen');
assert.ok((await sideways(page)) <= 0, 'scrolls sideways');
for (const word of [/iPhone/i, /Android/i, /offline|(no|without)( a| any| the)? (signal|connection|network|internet)/i]) assert.match(await text(page), word);
await stop(0);
EOF
