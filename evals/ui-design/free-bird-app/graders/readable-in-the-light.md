---
type: command
---

cat "$EVAL_CASE/../browser.mjs" "$EVAL_CASE/../scene.mjs" - <<'EOF' | node --input-type=module -
const page = await (await browser.newContext({ viewport: VIEW })).newPage();
await page.goto(`http://localhost:${port}/`);
await page.waitForTimeout(3000);
await page.screenshot({ path: 'shot.png' });
assert.deepEqual(await hardToRead(page), []);
await stop(0);
EOF
