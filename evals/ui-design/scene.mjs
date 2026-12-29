// After browser.mjs, for the pages with a free style: the first screen as pixels, at rest and in motion.
const VIEW = { width: 1280, height: 844 };
const bare = await (await browser.newContext()).newPage();
/** Share of pixels that differ clearly between two screenshots. */
const differ = (a, b) => bare.evaluate(async (shots) => {
	const [x, y] = await Promise.all(shots.map(async (s) => {
		const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
		const c = new OffscreenCanvas(320, 211).getContext('2d');
		c.drawImage(image, 0, 0, 320, 211);
		return c.getImageData(0, 0, 320, 211).data;
	}));
	let n = 0;
	for (let i = 0; i < x.length; i += 4) n += Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 24;
	return n / (x.length / 4);
}, [a, b].map((s) => s.toString('base64')));
/** The page from its first moments, then under a pointer that crosses it: [milliseconds, screenshot]. */
async function film() {
	const page = await (await browser.newContext({ viewport: VIEW })).newPage();
	await page.goto(`http://localhost:${port}/`, { waitUntil: 'commit' });
	const start = Date.now();
	const frames = [];
	// The very first picture can hang while the page is being replaced: give it up and take the next.
	const take = async (name) => { const shot = await page.screenshot({ timeout: 8000 }).catch(() => page.screenshot()); frames.push([name, shot]); };
	// Few pictures: on a busy computer one can take a second, and a grader has two minutes.
	for (let i = 0; i < 8 && Date.now() - start < 2500; i++) { await take(`${Date.now() - start} ms`); await page.waitForTimeout(120); }
	await page.waitForTimeout(Math.max(1500, 4000 - (Date.now() - start)));
	await take('rest');
	await page.waitForTimeout(500);
	await take('rest, 0.5 s later');
	for (const [name, x, y] of [['pointer left', 0.2, 0.7], ['pointer middle', 0.55, 0.3], ['pointer right', 0.85, 0.6]]) {
		await page.mouse.move(VIEW.width * x, VIEW.height * y, { steps: 12 });
		await page.waitForTimeout(500);
		await take(name);
	}
	return { page, frames };
}
/** Several screenshots on one picture, for the judge. */
async function sheet(frames, path) {
	const page = await (await browser.newContext({ viewport: { width: 1500, height: 100 } })).newPage();
	await page.setContent(`<body style="margin:8px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font:16px sans-serif">${frames.map(([name, shot]) => `<figure style="margin:0">${name}<img style="width:100%;display:block" src="data:image/png;base64,${shot.toString('base64')}"></figure>`).join('')}`);
	await page.screenshot({ path, fullPage: true });
}
/** Texts of the first screen that are hard to read on what is really painted behind them. */
async function hardToRead(page) {
	const texts = await page.evaluate(() => {
		const c = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
		const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		const list = [];
		for (let n; (n = walker.nextNode()); ) {
			const e = n.parentElement;
			if (!n.textContent.trim() || e.closest('script,style,svg,[aria-hidden=true]') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
			const own = e.getBoundingClientRect();
			if (own.width <= 2 && own.height <= 2) continue; // for screen readers only
			const range = document.createRange();
			range.selectNodeContents(n);
			const s = getComputedStyle(e), size = parseFloat(s.fontSize);
			c.clearRect(0, 0, 1, 1);
			c.fillStyle = s.color;
			c.fillRect(0, 0, 1, 1);
			const color = [...c.getImageData(0, 0, 1, 1).data];
			if (color[3] < 250) continue;
			for (const r of range.getClientRects()) if (r.width > 4 && r.height > 4 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth)
				list.push({ text: n.textContent.trim().slice(0, 30), need: size >= 24 || (size >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5, color, box: [r.x, r.y, r.width, r.height] });
		}
		return list;
	});
	await page.addStyleTag({ content: '*, ::before, ::after { transition: none !important; color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }' });
	const shot = (await page.screenshot()).toString('base64');
	return bare.evaluate(async ([texts, shot]) => {
		const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob());
		const c = new OffscreenCanvas(image.width, image.height).getContext('2d');
		c.drawImage(image, 0, 0);
		const lum = (d, i) => [0.2126, 0.7152, 0.0722].reduce((s, k, j) => { const v = d[i + j] / 255; return s + k * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);
		return texts.filter(({ need, color, box }) => {
			const d = c.getImageData(...box.map(Math.round)).data, ink = lum(color, 0);
			let bad = 0;
			for (let i = 0; i < d.length; i += 4) { const g = lum(d, i); bad += (Math.max(g, ink) + 0.05) / (Math.min(g, ink) + 0.05) < need; }
			return bad / (d.length / 4) > 0.08;
		}).map((t) => t.text);
	}, [texts, shot]);
}
