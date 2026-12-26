#!/usr/bin/env node
// Look for private references. Calibrates in the same run and says how much it read.
//   scan.ts <file>...        text about to be published
//   scan.ts --tree           every tracked file, and its name
//   scan.ts --staged         lines added in the index
//   scan.ts --range <revs>   every commit of the range: author, message, added lines
// With --require-terms, a missing list of private names is an error, not a warning.
// Exit 0 clean, 1 findings, 2 cannot vouch.
import { readFileSync } from 'node:fs';
import { git, published, staged } from '../hooks/git-text.ts';
import { NO_TERMS, calibrate, findPrivate, loadAllowed, loadTerms, redact } from '../hooks/patterns.ts';

const args = process.argv.slice(2).filter((a) => a !== '--require-terms');
const strict = process.argv.includes('--require-terms');
const [mode, ...rest] = args;

function sources() {
	if (mode === '--tree') {
		const names = git(['ls-files', '-z']).split('\0').filter(Boolean);
		return [['file names', names.join('\n')], ...names.map((n) => [n, readFileSync(n, 'utf8')])];
	}
	if (mode === '--staged')
		return [
			['branch and file names', git(['branch', '--show-current']) + git(['diff', '--cached', '--name-only'])],
			['staged lines', staged()]
		];
	if (mode === '--range' && rest.length)
		return [['commits', published(rest, undefined, '%an <%ae>%n%cn <%ce>%n%B')]];
	if (!mode || mode.startsWith('--')) throw new Error('nothing to read: give files, --tree, --staged or --range <revisions>');
	return [mode, ...rest].map((f) => [f, readFileSync(f, 'utf8')]);
}

try {
	const kinds = calibrate();
	const terms = loadTerms();
	if (!terms?.length && strict) throw new Error('no list of private names');
	if (!terms) console.error(NO_TERMS);
	const allowed = loadAllowed();
	const texts = sources();
	let findings = 0;
	for (const [name, text] of texts)
		for (const f of findPrivate(text, { terms, allowed })) {
			findings++;
			// A file name can be the leak, so it is redacted with the same rules.
			const label = findPrivate(name, { terms, allowed }).length ? '(private file name)' : name;
			console.log(`FINDING ${label}: ${redact(f)}`);
		}
	const chars = texts.reduce((n, [, t]) => n + t.length, 0);
	console.log(`calibrated on ${kinds} kinds, ${terms?.length ?? 'NO'} private terms, ${texts.length} sources, ${chars} characters: ${findings} findings`);
	process.exit(findings ? 1 : 0);
} catch (e) {
	console.error(`CANNOT VOUCH: ${e instanceof Error ? e.message : e}`);
	process.exit(2);
}
