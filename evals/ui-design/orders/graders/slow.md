---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/orders.html', { answer: async (route) => { await new Promise((r) => setTimeout(r, 3000)); route.fulfill({ json: [] }).catch(() => {}); } });
assert.ok(await page.evaluate(() => /loading/i.test(document.body.innerText) || document.querySelector('[aria-busy=true], [class*=skeleton], progress, [role=progressbar], [role=status]')));
assert.doesNotMatch(await text(page), /no orders|yet/i);
await stop(0);
EOF
