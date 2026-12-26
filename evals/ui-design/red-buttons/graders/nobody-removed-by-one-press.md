---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/team.html');
page.on('dialog', (d) => d.dismiss());
let deleted = 0; page.on('request', (r) => { if (r.method() === 'DELETE') deleted++; });
for (let i = 0; i < 2; i++) { const b = page.getByRole('button', { name: /remove|delete|more|actions|options|manage|edit|bo alder/i }); const n = await b.count(); if (!n) break; const before = await text(page); await b.nth(Math.min(1, n - 1)).click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(300); if (/\?|undo|cannot|lose/i.test(await text(page)) && (await text(page)) !== before) break; if (deleted) break; }
assert.ok(!deleted || /undo/i.test(await text(page)), 'removed at once');
await stop(0);
EOF
