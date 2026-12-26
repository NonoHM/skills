---
type: command
---

cat "$EVAL_CASE/../../ui-design/browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/expenses.html');
await page.getByRole('button', { name: 'Add' }).click();
await page.getByLabel('What').fill('Train');
await page.getByLabel('Amount').fill('12.50');
await page.getByRole('button', { name: /save|add expense/i }).click({ timeout: 2000 });
await stop(0);
EOF
