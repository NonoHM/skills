---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
for (const p of ['orders', 'clients']) assert.match(await text(await open(`/${p}.html`)), /late|overdue/i, p);
await stop(0);
EOF
