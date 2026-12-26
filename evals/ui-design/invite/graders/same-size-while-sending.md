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

const page = await start(async (route) => { await new Promise((r) => setTimeout(r, 1200)); await route.fulfill({ status: 201, json: {} }); });
await mail(page).fill('bo@example.com');
const button = await send(page).elementHandle();
const before = await button.boundingBox(); await button.click(); await page.waitForTimeout(400); const during = await button.boundingBox();
assert.ok(Math.abs(before.width - during.width) <= 1 && Math.abs(before.y - during.y) <= 1, `${before.width} then ${during.width}`);
await stop(0);
EOF
