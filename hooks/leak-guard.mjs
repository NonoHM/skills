#!/usr/bin/env node
// PreToolUse hook on Bash: refuses a push or a GitHub write that would publish a private reference.
// Exit 2 blocks. It reads the command shapes an agent normally writes, not every shell program: a
// script or an alias that publishes by itself is not seen, so keep the same scan in CI.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, resolve } from 'node:path';
import { git, published } from './git-text.mjs';
import { findPrivate, loadAllowed, loadTerms, redact } from './patterns.mjs';

/** @param {string} why @returns {never} */
const block = (why) => {
	console.error(`leak-guard: BLOCKED. ${why}`);
	process.exit(2);
};

/**
 * Simple commands of a shell line, as words without redirections, the heredoc bodies and the files
 * written. "\u0001" marks an expansion.
 * @param {string} source
 */
function parse(source) {
	/** @type {string[]} */
	const bodies = [];
	/** @param {string} body */
	const keep = (body) => {
		bodies.push(body);
		return '';
	};
	const text = source
		.replace(/\\\n/g, '')
		.replace(/\$\(\s*cat\s+<<-?\s*(['"]?)(\w+)\1\n([\s\S]*?)\n?[ \t]*\2\s*\)/g, (_, q, tag, body) => keep(body))
		.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n([\s\S]*?)\n?[ \t]*\2(?=\n|$)/g, (_, q, tag, rest, body) => rest + keep(body));
	/** @type {string[][]} */
	const commands = [[]];
	/** @type {string | null} */
	let word = null;
	let quote = '';
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quote === "'" ? c === "'" : quote && c === quote) quote = '';
		else if (quote === "'") word = (word ?? '') + c;
		else if (c === '\\') word = (word ?? '') + (text[++i] ?? '');
		else if (!quote && (c === '"' || c === "'")) (quote = c), (word ??= '');
		else if (c === '`' || (c === '$' && /[A-Za-z_({]/.test(text[i + 1] ?? ''))) word = (word ?? '') + '\u0001' + c;
		else if (quote || !/[\s;&|(){}]/.test(c)) {
			if (!quote && c === '#' && word === null) while (i + 1 < text.length && text[i + 1] !== '\n') i++;
			else word = (word ?? '') + c;
		} else {
			if (word !== null) commands.at(-1)?.push(word);
			word = null;
			// "2>&1" and "&>" are redirections, not the end of a command.
			if (/[\n;|(){}]/.test(c) || (c === '&' && text[i - 1] !== '>' && text[i + 1] !== '>')) commands.push([]);
		}
	}
	if (word !== null) commands.at(-1)?.push(word);
	/** @type {string[]} */
	const written = [];
	const plain = commands.map((words) =>
		words.filter((w, i) => {
			const [, sign, target] = /^(?:\d*|&)(>>?|<)(?!&)(.*)$/s.exec(words[i - 1]?.match(/^(?:\d*|&)(>>?|<)$/) ? `${words[i - 1]}${w}` : w) ?? [];
			if (sign?.startsWith('>') && target) written.push(target);
			return !sign && !/^\d*>&/.test(w);
		})
	);
	return { commands: plain.filter((w) => w.length), bodies, written };
}

/** @param {string} dir @param {string} word */
const path = (dir, word) => resolve(dir, word.replace(/^~(?=\/|$)/, homedir()));

/** The revisions named by the words after `git push`. @param {string[]} words @param {string} dir */
function pushed(words, dir) {
	const targets = [];
	let everything = false;
	for (let i = 0; i < words.length; i++) {
		const w = words[i];
		if (/^(-o|--push-option|--receive-pack|--exec|--repo)$/.test(w)) i++;
		else if (/^--(all|branches|mirror|tags|follow-tags)$/.test(w)) everything = true;
		else if (!w.startsWith('-')) targets.push(w);
	}
	const sources = targets.slice(1).map((t) => t.replace(/^\+/, '').split(':')[0]).filter(Boolean);
	for (const s of sources) git(['rev-parse', '--verify', '--quiet', `${s}^{commit}`], dir);
	if (everything) sources.push('--branches', '--tags');
	// Only what this destination already has is published. Not a known remote name: nothing is.
	const known = targets[0] ? `--remotes=${targets[0]}` : '--remotes';
	return [...(sources.length || targets.length > 1 ? sources : ['HEAD']), '--not', known];
}

const TEXT = /^(--(body|title|notes|description|message|subject)|-[btndm])$/;
const FILE = /^(--(body-file|notes-file|input)|-F)$/;
const WHERE = /^(-R|--repo|--template|-T|--hostname|--jq|-q)$/;

/**
 * What a `gh` write publishes: its words, minus those that only say where, and the files it reads.
 * @param {string[]} words @param {string} dir @param {{ bodies: string[], written: string[] }} shell
 */
function posted(words, dir, { bodies, written }) {
	/** @type {[string, string][]} */
	const texts = [];
	/** @param {string} value */
	const readable = (value) => {
		if (value.includes('\u0001')) throw new Error('the text holds a shell expansion. Write the text to a file and pass --body-file <file>');
		return value;
	};
	/** @param {string} name */
	const file = (name) => {
		// Written by the same command from a heredoc: that text is already read.
		if (name !== '-' && written.includes(name) && bodies.length) return;
		if (written.includes(name)) throw new Error('the file is written by the same command. Write it first, then publish');
		if (name !== '-') texts.push([basename(name), readFileSync(path(dir, readable(name)), 'utf8')]);
		else if (!bodies.length) throw new Error('the text comes from a pipe. Write it to a file and pass --body-file <file>');
	};
	const api = words[1] === 'api';
	const args = words.slice(1).flatMap((w) => (/^--[a-z-]+=/.test(w) ? [w.slice(0, w.indexOf('=')), w.slice(w.indexOf('=') + 1)] : [w]));
	for (let i = 0; i < args.length; i++) {
		const [flag, value] = [args[i], args[i + 1] ?? ''];
		if (WHERE.test(flag)) i++;
		else if (api && /^(-f|-F|--field|--raw-field)$/.test(flag)) {
			const at = /^(-F|--field)$/.test(flag) && /^[^=]*=@(.*)$/s.exec(value);
			at ? file(at[1]) : texts.push(['the command', readable(value)]);
			i++;
		} else if (FILE.test(flag)) file(args[++i] ?? '-');
		else if (TEXT.test(flag)) texts.push(['the command', readable(args[++i] ?? '')]);
		else if (/^(gist|release)$/.test(words[1]) && i > 1 && /^[^-].*\.\w+$/.test(flag) && !/^v?\d/.test(flag)) file(flag.split('#')[0]);
		else texts.push(['the command', flag]);
	}
	return texts;
}

try {
	const { tool_input, cwd } = JSON.parse(readFileSync(0, 'utf8'));
	const { commands, ...shell } = parse(tool_input.command);
	let commits = false;
	let read = false;
	const found = [];
	let dir = cwd ?? process.cwd();
	for (let words of commands) {
		while (/^(\w+=.*|env|sudo|command|time|then|do|if|!)$/s.test(words[0] ?? '')) words = words.slice(1);
		const [program, ...args] = words;
		/** @type {[string, string][]} */
		let texts = [];
		let here = dir;
		if (program === 'cd') {
			// A folder only the shell can name: stay where the session is.
			const next = path(dir, args[0] ?? '~');
			if (existsSync(next)) dir = next;
		}
		else if (program === 'git') {
			let i = 0;
			for (; args[i]?.startsWith('-'); i++) {
				if (args[i] === '-C') here = path(here, args[++i]);
				else if (args[i] === '-c') i++;
			}
			if (args[i] === 'commit') commits = true;
			if (args[i] === 'push' && commits) throw new Error('the commit does not exist yet. Commit first, then push in a separate command');
			if (args[i] === 'push') texts = [['the command', args.slice(i + 1).join(' ')], ['the commits to push', published(pushed(args.slice(i + 1), here), here)]];
		} else if (program === 'gh' && (args[0] === 'api' || /^(create|new|edit|comment|review|merge|close|upload)$/.test(args[1])))
			texts = [...posted(words, dir, shell), ...shell.bodies.map((b) => /** @type {[string, string]} */ (['the command', b]))];
		if (!texts.length) continue;
		read = true;
		const options = { terms: loadTerms(here), allowed: loadAllowed(here) };
		for (const [name, text] of texts) for (const f of findPrivate(text, options)) found.push(`${name}: ${redact(f)}`);
	}
	// Not taken apart above (a wrapper, bash -c, a flag before the subcommand): read all of it.
	const raw = tool_input.command.replace(/\\\n/g, '');
	const pushes = /\bgit\b[^\n]*\bpush\b/.test(raw);
	if (!read && (pushes || /\bgh\b[^\n]*\s(api|create|new|edit|comment|review|merge|close|upload)\b/.test(raw))) {
		const text = pushes && existsSync(resolve(dir, '.git')) ? raw + published(['HEAD', '--not', '--remotes'], dir) : raw;
		for (const f of findPrivate(text, { terms: loadTerms(dir), allowed: loadAllowed(dir) })) found.push(`the command: ${redact(f)}`);
	}
	if (found.length)
		block(
			`Private reference in what this would publish:\n  ${found.slice(0, 10).join('\n  ')}\n` +
				'Remove it, or ask the user to accept the exact string in .leak-allow.'
		);
} catch (e) {
	block(`Could not check what this would publish: ${e instanceof Error ? e.message : e}`);
}
