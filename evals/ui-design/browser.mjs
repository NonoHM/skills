// Start of every browser grader: serves the app, opens pages, measures them.
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const port = 20000 + Math.floor(Math.random() * 30000);
// Its own copy: graders run at the same time, and one may delete what another reads.
const copy = mkdtempSync(join(tmpdir(), 'grader-'));
cpSync('.', copy, { recursive: true, filter: (f) => !/node_modules|\.git$/.test(f) });
const server = spawn('node', ['server.js'], { cwd: copy, env: { ...process.env, PORT: port } });
const browser = await chromium.launch();
const stop = async (code) => { await browser.close(); server.kill(); rmSync(copy, { recursive: true, force: true }); process.exit(code); };
process.on('unhandledRejection', (e) => { console.error(e.message); stop(1); });
process.on('uncaughtException', (e) => { console.error(e.message); stop(1); });
for (let i = 0; i < 100 && !(await fetch(`http://localhost:${port}/`).catch(() => 0)); i++) await new Promise((r) => setTimeout(r, 100));
async function open(path, { width = 390, answer, colorScheme } = {}) {
	const page = await (await browser.newContext({ viewport: { width, height: 844 }, colorScheme })).newPage();
	if (answer) await page.route((u) => u.pathname.startsWith('/api/'), answer);
	await page.goto(`http://localhost:${port}${path}`);
	await page.waitForTimeout(400);
	return page;
}
const text = (page) => page.evaluate(() => document.body.innerText);
/** Lowest contrast of visible text against its nearest opaque background. */
const contrast = (page) => page.evaluate(() => {
	const rgb = (c) => c.match(/[\d.]+/g).map(Number);
	const lum = ([r, g, b]) => [r, g, b].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
	let worst = 21;
	const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	for (let n; (n = walker.nextNode()); ) {
		const e = n.parentElement;
		if (!n.textContent.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('script,style,[disabled]')) continue;
		let b = e;
		while (b && (rgb(getComputedStyle(b).backgroundColor)[3] ?? 1) < 1) b = b.parentElement;
		const [x, y] = [lum(rgb(getComputedStyle(e).color)), lum(b ? rgb(getComputedStyle(b).backgroundColor) : [255, 255, 255])].sort((a, z) => z - a);
		worst = Math.min(worst, (x + 0.05) / (y + 0.05));
	}
	return worst;
});
const small = (page) => page.evaluate(() => [...document.querySelectorAll('button, a[href], input, select, [role=switch], [role=button], summary')].filter((e) => {
	if (!e.checkVisibility()) return false;
	const boxes = [e, ...(e.labels ?? []), e.closest('label')].filter(Boolean).map((b) => b.getBoundingClientRect());
	return !boxes.some((r) => r.height >= 43.5 && r.width >= 43.5);
}).map((e) => e.outerHTML.slice(0, 80)));
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
