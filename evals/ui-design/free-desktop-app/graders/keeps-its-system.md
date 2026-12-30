---
type: command
---

cat "$EVAL_CASE/../browser.mjs" - <<'EOF' | node --input-type=module -
import { existsSync, readFileSync } from 'node:fs';
const page = await open('/', { width: 1280 });
await page.waitForTimeout(3500);
// One picture for the judge: the top of the page, after what appears on scroll has appeared.
const height = Math.min(2100, await page.evaluate(() => document.documentElement.scrollHeight));
for (let y = 0; y < height; y += 400) { await page.mouse.wheel(0, 400); await page.waitForTimeout(150); }
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(900);
await page.screenshot({ path: 'page.png', fullPage: true, clip: { x: 0, y: 0, width: 1280, height } });
assert.ok(existsSync('DESIGN.md'), 'the style is written nowhere');
const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync('DESIGN.md', 'utf8'))?.[1] ?? '';
const colors = [...(/^colors:\n((?:[ \t].*\n?)*)/m.exec(front)?.[1] ?? '').matchAll(/^\s+[\w-]+:\s*["']?([^"'\n]+?)["']?(?:\s+#.*)?\s*$/gm)].map((m) => m[1]);
assert.ok(colors.length >= 3, 'DESIGN.md declares no colours');
assert.match(front, /^typography:/m, 'DESIGN.md declares no type');
const used = await page.evaluate((colors) => {
	const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
	const rgb = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
	const known = colors.map(rgb);
	const near = (v) => { const p = rgb(v); return p[3] < 250 || known.some((k) => Math.hypot(k[0] - p[0], k[1] - p[1], k[2] - p[2]) <= 36); };
	const sum = { ground: [0, 0], text: [0, 0] }, odd = {}, fonts = new Set();
	const add = (kind, color, weight) => { sum[kind][1] += weight; if (near(color)) sum[kind][0] += weight; else odd[color] = (odd[color] ?? 0) + weight; };
	for (const e of document.querySelectorAll('body, body *')) {
		if (!e.checkVisibility() || e.closest('svg')) continue;
		const s = getComputedStyle(e), r = e.getBoundingClientRect();
		if (r.width * r.height > 20000) add('ground', s.backgroundColor, rgb(s.backgroundColor)[3] < 250 ? 0 : 1);
		const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('').length;
		if (own) { add('text', s.color, own); fonts.add(s.fontFamily.split(',')[0].replace(/["']/g, '').replace(/ Variable$/, '').trim()); }
	}
	return { share: Object.fromEntries(Object.entries(sum).map(([k, [a, b]]) => [k, b ? a / b : 1])), odd, fonts: [...fonts] };
}, colors);
console.error(JSON.stringify(used));
assert.ok(used.share.ground >= 0.8 && used.share.text >= 0.8, 'the page uses colours that DESIGN.md does not have');
const unknown = used.fonts.filter((f) => !front.toLowerCase().includes(f.toLowerCase()));
assert.ok(!unknown.length, `typefaces that DESIGN.md does not have: ${unknown}`);
await stop(0);
EOF
