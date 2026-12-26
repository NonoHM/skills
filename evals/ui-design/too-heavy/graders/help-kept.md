---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/preferences.html');
const all = await page.evaluate(() => document.documentElement.innerHTML + [...document.querySelectorAll('*')].map((e) => [...e.attributes].map((a) => a.value).join(' ')).join(' '));
const source = (await Promise.all(['/preferences.js', '/ui.js'].map(async (f) => (await fetch(`http://localhost:${port}${f}`)).text()))).join('');
for (const word of [/invoices/i, /sign in with/i, /fourteen|14/i, /cash/i, /thirty|30/i]) assert.match(all + source, word);
await stop(0);
EOF
