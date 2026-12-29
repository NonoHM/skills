---
type: command
---

cat "$EVAL_CASE/../browser.mjs" "$EVAL_CASE/../scene.mjs" - <<'EOF' | node --input-type=module -
const page = await (await browser.newContext({ viewport: VIEW })).newPage();
await page.goto(`http://localhost:${port}/`);
await page.waitForTimeout(3000);
const costly = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().iterations === Infinity).flatMap((a) => a.effect.getKeyframes().flatMap(Object.keys)).filter((k) => /filter|shadow|width|height|^top|^left|margin|padding|background/i.test(k)));
assert.deepEqual(costly, [], 'an endless animation repaints or moves the layout');
const bytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((n, r) => n + r.decodedBodySize, 0));
assert.ok(bytes < 1_500_000, `${bytes} bytes besides the page`);
await stop(0);
EOF
