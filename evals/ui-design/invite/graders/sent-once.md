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

const page = await start(async (route) => { await new Promise((r) => setTimeout(r, 600)); await route.fulfill({ status: 201, json: {} }); });
await mail(page).fill('bo@example.com');
const button = await send(page).elementHandle();
await button.click(); await button.click({ force: true, timeout: 500 }).catch(() => {});
await page.waitForTimeout(1500);
assert.equal(posts.length, 1);
await stop(0);
EOF
