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

const page = await start((route) => route.fulfill({ status: 422, json: { error: 'This person is already in the team.' } }));
await mail(page).fill('ada@example.com'); await send(page).click();
const message = page.getByText('This person is already in the team.').first();
await message.waitFor({ timeout: 3000 });
const [a, b] = [await mail(page).boundingBox(), await message.boundingBox()];
assert.ok(b.y - (a.y + a.height) < 48 && b.y > a.y - 60, 'the message is far from the field');
assert.equal(await mail(page).inputValue(), 'ada@example.com');
await stop(0);
EOF
