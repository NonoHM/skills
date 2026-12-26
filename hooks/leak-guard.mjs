#!/usr/bin/env node
// PreToolUse hook on Bash: refuses a push or a GitHub write that would publish a private reference.
// Exit 2 blocks. It reads known command shapes only: a script or an alias that publishes by itself is
// not seen, so keep the same scan in CI.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { outgoing } from './git-text.mjs';
import { findPrivate, loadAllowed, loadTerms, redact } from './patterns.mjs';

const block = (why) => {
	console.error(`leak-guard: BLOCKED. ${why}`);
	process.exit(2);
};
const WORD = `("[^"]*"|'[^']*'|[^\\s;&|]+)`;
const bare = (word) => word.replace(/^(["'])(.*)\1$/s, '$2').replace(/^~(?=\/|$)/, homedir());

try {
	const { tool_input, cwd } = JSON.parse(readFileSync(0, 'utf8'));
	const command = tool_input.command;
	const pushes = /\bgit\b[^;&|\n]*\spush\b/.test(command);
	const writes = /\bgh\b[^;&|\n]*\s(create|edit|comment|review|merge|close|api|upload)\b/.test(command);
	if (!pushes && !writes) process.exit(0);

	// Where the command runs: the last `cd` or `git -C` before it.
	const moves = [...command.matchAll(new RegExp(`(?:^|[;&|\\n]\\s*)cd\\s+${WORD}|\\bgit\\s+-C\\s+${WORD}`, 'g'))];
	const dir = moves.reduce((d, m) => resolve(d, bare(m[1] ?? m[2])), cwd ?? process.cwd());

	const texts = [];
	if (writes) {
		const BODY = new RegExp(`(?:--body-file|--notes-file|--input|-F)[ =]${WORD}`, 'g');
		for (const [, word] of command.matchAll(BODY)) {
			const file = bare(word);
			if (file === '-' || (/\sapi\s/.test(command) && file.includes('='))) continue; // stdin or an api field
			texts.push([file.split('/').at(-1), readFileSync(resolve(dir, file), 'utf8')]);
		}
		// Paths and repository names that say where, not what, are not published.
		const WHERE = new RegExp(`(?:\\bcd|-C|-R|--repo|--body-file|--notes-file|--input|-F)[ =]${WORD}`, 'g');
		texts.push(['the command', command.replace(WHERE, (m, w) => (w.includes('=') ? m : ' '))]);
	}
	if (pushes) texts.push(['the commits to push', outgoing(['log', '-p', '--format=%B', 'HEAD', '--not', '--remotes'], dir)]);

	const options = { terms: loadTerms(dir), allowed: loadAllowed(dir) };
	const found = texts.flatMap(([name, text]) => findPrivate(text, options).map((f) => `${name}: ${redact(f)}`));
	if (found.length)
		block(`Private reference in what this would publish:\n  ${found.slice(0, 10).join('\n  ')}\nRemove it, or ask the user to accept the exact string in .leak-allow.`);
} catch (e) {
	block(`Could not check what this would publish: ${e.message}`);
}
