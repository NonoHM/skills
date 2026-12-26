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

const page = await start((route) => route.abort());
await mail(page).fill('bo@example.com'); await send(page).click(); await page.waitForTimeout(500);
assert.match(await text(page), /could ?n.t|cannot|can.t|unable|wrong|fail|error|try again|connection/i);
assert.equal(await mail(page).inputValue(), 'bo@example.com');
await stop(0);
EOF
