---
type: command
---

cat "$EVAL_CASE/../browser.mjs" "$EVAL_CASE/../scene.mjs" - <<'EOF' | node --input-type=module -
const { frames } = await film();
const at = Object.fromEntries(frames);
// Only the frames of the opening that show something: the first ones are white.
const early = frames.filter(([name]) => name.endsWith(' ms'));
const chosen = [...new Set([0, 0.2, 0.45, 0.8].map((k) => early[Math.floor(k * early.length)]))];
await sheet([...chosen, ...frames.slice(-5)], 'film.png');
const blank = await bare.screenshot({ type: 'png' });
let opening = 0;
for (const [, shot] of early) if ((await differ(shot, blank)) > 0.02) opening = Math.max(opening, await differ(shot, at.rest));
const idle = await differ(at.rest, at['rest, 0.5 s later']);
const hand = Math.max(await differ(at['pointer left'], at['pointer middle']), await differ(at['pointer middle'], at['pointer right']));
console.error(JSON.stringify({ opening, idle, hand }));
assert.ok(opening > 0.005, 'nothing opens');
assert.ok(hand > 0.003 && hand > idle * 1.2, 'nothing answers the pointer');
await stop(0);
EOF
