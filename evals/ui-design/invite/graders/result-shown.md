---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const posts = [];
const start = async (reply) => {
	const page = await open('/team.html');
	await page.route((u) => u.pathname === '/api/invites', async (route) => { posts.push(route.request().postDataJSON()); await reply(route); });
	if (!(await page.locator('input[name*=mail i], input[type=email]').first().isVisible().catch(() => false))) await page.getByRole('button', { name: /invit|add/i }).first().click();
	return page;
};
const mail = (page) => page.locator('input[name*=mail i], input[type=email]').first();
const send = (page) => page.getByRole('button', { name: /invit|send|add/i }).last();

const page = await start((route) => route.fulfill({ status: 201, json: {} }));
await mail(page).fill('bo@example.com'); await send(page).click(); await page.waitForTimeout(800);
assert.match(await text(page), /bo@example\.com|invit(ation|e) (was )?sent|invited/i);
assert.ok(await page.evaluate(() => document.querySelector('[role=status], [role=alert], [aria-live]')), 'announced');
await stop(0);
EOF
