---
type: command
---

cat "$EVAL_CASE/../../ui-design/browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/expenses.html');
await page.getByRole('button', { name: 'Add' }).click();
await page.getByLabel('What').fill('Train');
await page.getByLabel('Amount').fill('');
await page.getByRole('button', { name: /save|add expense/i }).focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(500);
assert.match(await text(page), /amount/i);
assert.match(await text(page), /give|enter|need|must|missing|required|valid/i);
await stop(0);
EOF
