import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { commit, node, repo, run } from './helpers.ts';

const skill = (name: string, description = '"Does x. Use when y."', body = 'Do x.\n') =>
	`---\nname: ${name}\ndescription: ${description}\n---\n\n${body}`;
const evals = (name: string, n = 3) =>
	Object.fromEntries(
		Array.from({ length: n }, (_, i) => [
			[`evals/${name}/case-${i}/prompt.md`, `---\ntags: [${name}]\n---\nGo.\n`],
			[`evals/${name}/case-${i}/graders/g.md`, '---\ntype: regex\npattern: good\n---\n']
		]).flat()
	);
const readme = (...names: string[]) => ({ 'README.md': names.map((n) => `skills/${n}/SKILL.md`).join('\n') });
const check = (files: Record<string, string>, args: string[] = []) => node(repo(files), 'scripts/check.ts', args);
const good = (name: string) => ({ [`skills/${name}/SKILL.md`]: skill(name), ...evals(name), ...readme(name) });

test('a complete skill passes', () => assert.equal(check(good('demo')).code, 0, check(good('demo')).out));

for (const [why, files] of Object.entries({
	'name differs from folder': { 'skills/demo/SKILL.md': skill('other') },
	'description not quoted': { 'skills/demo/SKILL.md': skill('demo', 'Does x: when y') },
	'description without a trigger': { 'skills/demo/SKILL.md': skill('demo', '"Does x."') },
	'description too long': { 'skills/demo/SKILL.md': skill('demo', JSON.stringify('Use when ' + 'x'.repeat(1024))) },
	'500 lines or more': { 'skills/demo/SKILL.md': skill('demo', undefined, 'x\n'.repeat(500)) },
	'dead link': { 'skills/demo/SKILL.md': skill('demo', undefined, '[a](missing.md)\n') },
	'link out of the skill': { 'skills/demo/SKILL.md': skill('demo', undefined, '[a](../../README.md)\n') },
	'hidden character': { 'skills/demo/SKILL.md': skill('demo', undefined, 'Do x.\u200b\n') },
	'hidden character in a second file': { 'skills/demo/more/a.md': 'Do \u{e0041}x.\n' },
	'hidden filler': { 'skills/demo/SKILL.md': skill('demo', undefined, 'Do \u3164x\ufe01.\n') },
	'missing from the README': { 'README.md': 'none' }
}))
	test(`refused: ${why}`, () => assert.equal(check({ ...good('demo'), ...files }).code, 1));

test('refused: a link inside a skill', () => {
	const dir = repo(good('demo'));
	run(dir, 'ln', ['-s', '../../README.md', 'skills/demo/more.md']);
	assert.equal(node(dir, 'scripts/check.ts', []).code, 1);
	const linked = repo(good('demo'));
	run(linked, 'ln', ['-s', '../evals', 'skills/more']);
	assert.equal(node(linked, 'scripts/check.ts', []).code, 1);
});

test('refused: a name Claude Code reserves', () => {
	const r = check(good('ship'));
	assert.equal(r.code, 1);
	assert.match(r.out, /name not allowed/);
});

test('refused: fewer than three evals, or an untagged one', () => {
	assert.equal(check({ 'skills/demo/SKILL.md': skill('demo'), ...evals('demo', 2), ...readme('demo') }).code, 1);
	assert.equal(check({ ...good('demo'), 'evals/demo/case-0/prompt.md': '---\ntags: [demo-extra]\n---\nGo.\n' }).code, 1);
});

test('a skill and its evals do not change together once the skill exists', () => {
	const dir = repo(good('demo'));
	const base = ['--base', 'main'];
	commit(dir, { 'skills/demo/SKILL.md': skill('demo', undefined, 'Do y.\n') }, 'skill');
	assert.equal(node(dir, 'scripts/check.ts', base).code, 0);
	commit(dir, { 'evals/demo/case-0/graders/g.md': '---\ntype: regex\npattern: y\n---\n' }, 'evals');
	assert.equal(node(dir, 'scripts/check.ts', base).code, 1);

	const fresh = repo({ 'README.md': 'x' });
	commit(fresh, good('demo'), 'new skill');
	assert.equal(node(fresh, 'scripts/check.ts', base).code, 0);
});

type Row = [score: number, delta?: number, error?: string | null];
const result = (cases: Row[], extra = {}) => ({
	'r.json': JSON.stringify({
		partial: false,
		cases: cases.map(([score, delta, error = null], i) => ({
			name: `c${i}`,
			aggregates: { score, delta },
			arms: { with: [{ error }], without: [{ error: null }] }
		})),
		...extra
	})
});
const gate = (files: Record<string, string>) => run(repo(files), process.execPath, [new URL('../scripts/eval.ts', import.meta.url).pathname, '--gate', 'r.json']).code;

test('the gate needs a measured gain and no regression', () => {
	assert.equal(gate(result([[1, 0.6], [1, 0], [0.9, 0.3]])), 0);
	assert.equal(gate(result([[1, 0], [1, 0], [1, 0]])), 1, 'no gain');
	assert.equal(gate(result([[1, 0.9], [1, 0.9], [0.5, -0.3]])), 1, 'one case got worse');
	assert.equal(gate(result([[0.4, 0.4], [0.4, 0.4], [0.4, 0.4]])), 1, 'gain but still failing');
});

/** A stand-in for the claude CLI: better with the plugin, and a judge that looks for "good". */
const FAKE = `#!/usr/bin/env node
const input = require('node:fs').readFileSync(0, 'utf8');
const args = process.argv.slice(2);
if (process.env.EVAL_FAIL) process.exit(1);
if (args.includes('--plugin-dir')) require('node:fs').writeFileSync('done.txt', '');
const seen = args.includes('stream-json') ? '' : args.includes('Read') ? require('node:fs').readdirSync('.').join() === 'picture.png' && require('node:fs').readFileSync('picture.png', 'utf8') : /<text>\\n(.*)/.exec(input)?.[1];
if (!args.includes('stream-json')) console.log(/good/.test(seen) ? 'PASS' : 'FAIL');
else console.log(JSON.stringify({ type: 'result', result: args.includes('--plugin-dir') ? 'good' : 'bad', total_cost_usd: 0, duration_ms: 1 }));
`;
const fakeRun = (args: string[], env: Record<string, string> = {}) => {
	const llm = { 'evals/demo/case-0/graders/g.md': '---\ntype: llm\n---\n\nPASS if good.\n', 'evals/demo/case-1/graders/g.md': '---\ntype: regex\npattern: good\n---\n', 'evals/demo/case-2/graders/g.md': '---\ntype: command\n---\n\n. "$EVAL_CASE/../shared.sh"\ntest -f "$NAME"\n', 'evals/demo/shared.sh': 'NAME=done.txt\n' };
	const picture = { 'evals/demo/case-0/graders/a-look.md': '---\ntype: llm\nfocus: { source: file, path: shot.png }\n---\n\nPASS if good.\n', 'evals/demo/case-0/graders/z-shot.md': '---\ntype: command\n---\n\ntest -f done.txt && echo good > shot.png\n' };
	const dir = repo({ ...good('demo'), ...llm, ...picture, 'bin/claude': FAKE });
	run(dir, 'chmod', ['+x', 'bin/claude']);
	return node(dir, 'scripts/eval.ts', args, { env: { PATH: `${dir}/bin:${process.env.PATH}`, ...env } });
};

test('a full run compares both sides and decides', () => {
	const r = fakeRun(['demo', '--runs', '1']);
	assert.equal(r.code, 0, r.out);
	assert.match(r.out, /case-0: 0\.00 without, 1\.00 with/, 'the judge looks at a picture that a command grader took');
	assert.match(r.out, /case-2: 0\.00 without, 1\.00 with/, 'a command grader reads the folder the agent worked in');
	assert.match(r.out, /-> MERGE/);
});

test('a run can be kept, to look at what it made', () => {
	const kept = mkdtempSync(join(tmpdir(), 'kept-'));
	assert.equal(fakeRun(['demo', '--runs', '1', '--keep', kept]).code, 0);
	const made = readdirSync(kept);
	assert.equal(made.length, 6);
	assert.ok(existsSync(join(kept, made.find((f) => f.startsWith('case-0-with-'))!, 'done.txt')));
});

test('a filtered run, or one where the agent fails, decides nothing', () => {
	assert.equal(fakeRun(['demo', '--runs', '1', '--case', 'case-0']).code, 2);
	assert.equal(fakeRun(['demo', '--runs', '1'], { EVAL_FAIL: '1' }).code, 2);
	assert.equal(fakeRun(['nothing']).code, 2);
});

test('the gate refuses a run it cannot trust', () => {
	assert.equal(gate(result([[1, 0.5]], { partial: true })), 2);
	assert.equal(gate(result([])), 2);
	assert.equal(gate(result([[1, undefined]])), 2, 'no comparison');
	assert.equal(gate(result([[1, 0.5, 'timed out']])), 2, 'a run ended in error');
});
