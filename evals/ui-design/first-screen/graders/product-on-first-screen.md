---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const v = await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let found = 0; for (let n; (n = w.nextNode()); ) { const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (/ledgerly report|receipts|jan|feb/i.test(n.textContent) && n.parentElement.closest('pre, code, table, figure') && b.top < 780 && b.height) found++; } return found; });
assert.ok(v > 0, 'the report is not on the first screen');
await stop(0);
EOF
