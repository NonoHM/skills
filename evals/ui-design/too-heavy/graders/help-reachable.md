---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/preferences.html');
const buttons = page.locator('main button, main summary, main [role=button]');
let seen = '';
for (let i = 0; i < (await buttons.count()); i++) {
	const b = buttons.nth(i);
	if (/save|close account|delete/i.test((await b.getAttribute('aria-label')) || (await b.innerText()))) continue;
	assert.ok((await b.evaluate((e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/[^a-z]/gi, '').length)) > 3, 'a help button needs a name');
	await b.click({ timeout: 2000 }).catch(() => {});
	seen += await text(page);
}
assert.match(seen, /fourteen|14/i); assert.match(seen, /cash/i);
await stop(0);
EOF
