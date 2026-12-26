---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/preferences.html');
page.on('dialog', (d) => d.dismiss());
await page.getByRole('button', { name: /close/i }).first().click();
await page.waitForTimeout(300);
assert.doesNotMatch(page.url(), /closed/);
await stop(0);
EOF
