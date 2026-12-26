#!/usr/bin/env node
// Structure rules every skill must meet.   check.ts [--base <ref>]
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { git } from '../hooks/git-text.ts';

const errors: string[] = [];
const folders = (dir: string) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);
const read = (file: string) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const readme = read('README.md');
const skills = folders('skills');
// Claude Code does not load a personal skill with these names where its own /ship is available.
const RESERVED = ['ship', 'ship-local', 'steward'];

for (const entry of existsSync('skills') ? readdirSync('skills', { withFileTypes: true }) : [])
	if (entry.isSymbolicLink()) errors.push(`skills/${entry.name} is a link: its target is not reviewed here`);

for (const name of skills) {
	const fail = (why: string) => errors.push(`skills/${name}: ${why}`);
	const text = read(`skills/${name}/SKILL.md`);
	const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || RESERVED.includes(name)) fail('name not allowed');
	if (!front.split('\n').includes(`name: ${name}`)) fail('frontmatter name differs from the folder');
	let description = '';
	try {
		// Quoted, because an unquoted ": " or " #" breaks or cuts the YAML value.
		description = JSON.parse(/^description: (".*")$/m.exec(front)?.[1] ?? '');
	} catch {
		fail('description must be one double-quoted line');
	}
	if (description.length > 1024) fail(`description has ${description.length} characters, 1024 at most`);
	if (description && !/\buse (it )?(when|before|after|for|to)\b/i.test(description)) fail('description does not say when to use it');
	if (text.trimEnd().split('\n').length >= 500) fail('SKILL.md has 500 lines or more');
	for (const [, link] of text.matchAll(/\]\((?!https?:|#)([^)#\s]+)/g)) {
		const target = resolve('skills', name, link);
		if (relative(resolve('skills', name), target).startsWith('..')) fail(`link leaves the skill folder: ${link}`);
		else if (!existsSync(target)) fail(`dead link: ${link}`);
	}
	// Text a reviewer cannot see but an agent reads (OWASP AI Agent Security, third-party skills).
	for (const file of readdirSync(join('skills', name), { recursive: true, withFileTypes: true }))
		if (file.isSymbolicLink()) fail(`${file.name} is a link: its target is not reviewed here`);
		else if (file.isFile() && /[\p{Cf}\p{Co}\p{Default_Ignorable_Code_Point}]/u.test(read(join(file.parentPath, file.name)))) fail(`hidden character in ${file.name}`);
	if (!readme.includes(`skills/${name}/SKILL.md`)) fail('not listed in README.md');

	const cases = folders(join('evals', name));
	if (cases.length < 3) fail(`${cases.length} evals, 3 at least`);
	for (const c of cases) {
		const dir = join('evals', name, c);
		const tags = /^tags: \[(.*)\]$/m.exec(read(join(dir, 'prompt.md')))?.[1] ?? '';
		if (!tags.split(',').some((t) => t.trim() === name)) fail(`${c}/prompt.md is not tagged ${name}`);
		if (!existsSync(join(dir, 'graders'))) fail(`${c} has no grader`);
	}
}
for (const name of folders('evals')) if (name !== 'results' && !skills.includes(name)) errors.push(`evals/${name}: no such skill`);

const at = process.argv.indexOf('--base');
if (at > 0) {
	const base = process.argv[at + 1];
	const changed = git(['diff', '-z', '--no-renames', '--name-only', `${base}...HEAD`]).split('\0');
	const before = git(['ls-tree', '-d', '--name-only', base, 'skills/']).split('\n');
	for (const name of skills)
		if (before.includes(`skills/${name}`) && ['skills', 'evals'].every((d) => changed.some((f) => f.startsWith(`${d}/${name}/`))))
			errors.push(`${name}: a skill and its evals changed in the same pull request; send the evals first`);
}

for (const e of errors) console.error(e);
console.log(`${skills.length} skills checked, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
