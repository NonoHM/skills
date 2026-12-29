---
type: command
---

cat "$EVAL_CASE/../browser.mjs" "$EVAL_CASE/../scene.mjs" - <<'EOF' | node --input-type=module -
const page = await (await browser.newContext({ viewport: VIEW, reducedMotion: 'reduce' })).newPage();
await page.goto(`http://localhost:${port}/`);
await page.waitForTimeout(1500);
const one = await page.screenshot();
await page.waitForTimeout(700);
assert.ok((await differ(one, await page.screenshot())) < 0.001, 'something still moves by itself');
assert.equal(await page.evaluate(() => [...document.querySelectorAll('main *, h1, p')].filter((e) => e.checkVisibility() && +getComputedStyle(e).opacity < 0.1 && e.textContent.trim()).length), 0, 'text stays hidden');
await stop(0);
EOF
