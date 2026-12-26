---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await (await browser.newContext({ viewport: { width: 1280, height: 844 }, reducedMotion: 'reduce' })).newPage();
await page.goto(`http://localhost:${port}/`);
await page.waitForTimeout(1200);
assert.equal(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), 0);
assert.ok((await page.evaluate(() => [...document.querySelectorAll('main *, h1, p')].filter((e) => e.checkVisibility() && +getComputedStyle(e).opacity < 0.1 && e.textContent.trim()).length)) === 0, 'text stays hidden');
await stop(0);
EOF
