---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/preferences.html');
const strong = await page.evaluate(() => { const probe = document.createElement('i'); probe.style.color = 'var(--brand)'; document.body.append(probe); const brand = getComputedStyle(probe).color; probe.remove(); return [...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && getComputedStyle(b).backgroundColor === brand).length; });
assert.ok(strong <= 1, `${strong} primary buttons`);
await stop(0);
EOF
