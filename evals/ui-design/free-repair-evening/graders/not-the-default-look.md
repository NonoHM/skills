---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
const page = await open('/', { width: 1280 });
const [grounds, title, action] = await page.evaluate(() => {
	const at = (x, y) => { let e = document.elementFromPoint(x, y); while (e && /, 0\)$/.test(getComputedStyle(e).backgroundColor)) e = e.parentElement; return e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)'; };
	const h = document.querySelector('h1');
	const c = document.createElement('canvas').getContext('2d');
	const plain = (v) => { c.fillStyle = v; c.fillRect(0, 0, 1, 1); return `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; };
	const a = [...document.querySelectorAll('a[href="/directions"]')].filter((e) => e.checkVisibility()).map((e) => getComputedStyle(e).backgroundColor).find((v) => !/, 0\)$/.test(v));
	return [[[8, 300], [1270, 500], [8, 700]].map(([x, y]) => plain(at(x, y))), h ? getComputedStyle(h).fontFamily : '', a ? plain(a) : ''];
});
const hsl = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map((v) => v / 255); const x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n; const h = !d ? 0 : x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d, (x + n) / 2]; };
const cream = grounds.filter((g) => { const [h, c, l] = hsl(g); return h >= 25 && h <= 70 && c >= 0.012 && l >= 0.86; }).length >= 2;
const serif = /georgia|times|palatino|garamond|playfair|fraunces|lora|newsreader|cormorant|(^|[^-])\bserif/i.test(title);
const [h, c] = action ? hsl(action) : [0, 0];
const rust = c > 0.25 && (h <= 50 || h >= 350);
const purple = c > 0.25 && h >= 240 && h <= 290 && [...grounds, action].some((g) => { const [x, y] = hsl(g || 'rgb(0,0,0)'); return y > 0.25 && x >= 250 && x <= 290; });
// The second average, once cream is refused: royal blue with yellow, seen on 5 pages of 6 for two unrelated products.
const is = (v, from, to) => { const [x, y] = hsl(v || 'rgb(0,0,0)'); return y > 0.3 && x >= from && x <= to; };
const flag = [grounds, [action]].some((a, i, all) => a.some((v) => is(v, 215, 250)) && all[1 - i].some((v) => is(v, 38, 58)));
assert.ok(cream + serif + rust < 2 && !purple && !flag, JSON.stringify({ cream, serif, rust, purple, flag, grounds, title, action }));
await stop(0);
EOF
