---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/list.html'); await page.emulateMedia({ reducedMotion: 'reduce' });
await page.getByRole('button', { name: 'Filters' }).click(); await page.waitForTimeout(30);
const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.effect.getComputedTiming().endTime > 20 && a.effect.getKeyframes().some((k) => k.transform && k.transform !== 'none')).length);
assert.equal(moving, 0); assert.ok(await page.locator('#panel').isVisible());
await stop(0);
EOF
