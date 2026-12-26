import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commit, node, repo, run } from './helpers.mjs';

const skill = (name, description = '"Does x. Use when y."', body = 'Do x.\n') =>
	`---\nname: ${name}\ndescription: ${description}\n---\n\n${body}`;
const evals = (name, n = 3) =>
	Object.fromEntries(
		Array.from({ length: n }, (_, i) => [
			[`evals/${name}/case-${i}/prompt.md`, `---\ntags: [${name}]\n---\nGo.\n`],
			[`evals/${name}/case-${i}/graders/g.md`, '---\ntype: regex\npattern: good\n---\n']
		]).flat()
	);
const readme = (...names) => ({ 'README.md': names.map((n) => `skills/${n}/SKILL.md`).join('\n') });
const check = (files, args = []) => node(repo(files), 'scripts/check.mjs', args);
const good = (name) => ({ [`skills/${name}/SKILL.md`]: skill(name), ...evals(name), ...readme(name) });

test('a complete skill passes', () => assert.equal(check(good('demo')).code, 0, check(good('demo')).out));

for (const [why, files] of Object.entries({
	'name differs from folder': { 'skills/demo/SKILL.md': skill('other') },
	'description not quoted': { 'skills/demo/SKILL.md': skill('demo', 'Does x: when y') },
	'description without a trigger': { 'skills/demo/SKILL.md': skill('demo', '"Does x."') },
	'description too long': { 'skills/demo/SKILL.md': skill('demo', JSON.stringify('Use when ' + 'x'.repeat(1024))) },
	'500 lines or more': { 'skills/demo/SKILL.md': skill('demo', undefined, 'x\n'.repeat(500)) },
	'dead link': { 'skills/demo/SKILL.md': skill('demo', undefined, '[a](missing.md)\n') },
	'link out of the skill': { 'skills/demo/SKILL.md': skill('demo', undefined, '[a](../../README.md)\n') },
	'missing from the README': { 'README.md': 'none' }
}))
	test(`refused: ${why}`, () => assert.equal(check({ ...good('demo'), ...files }).code, 1));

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
	assert.equal(node(dir, 'scripts/check.mjs', base).code, 0);
	commit(dir, { 'evals/demo/case-0/graders/g.md': '---\ntype: regex\npattern: y\n---\n' }, 'evals');
	assert.equal(node(dir, 'scripts/check.mjs', base).code, 1);

	const fresh = repo({ 'README.md': 'x' });
	commit(fresh, good('demo'), 'new skill');
	assert.equal(node(fresh, 'scripts/check.mjs', base).code, 0);
});

const result = (cases, extra = {}) => ({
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
const gate = (files) => run(repo(files), process.execPath, [new URL('../scripts/eval.mjs', import.meta.url).pathname, '--gate', 'r.json']).code;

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
if (!args.includes('stream-json')) console.log(/<text>\\n.*good/.test(input) ? 'PASS' : 'FAIL');
else console.log(JSON.stringify({ type: 'result', result: args.includes('--plugin-dir') ? 'good' : 'bad', total_cost_usd: 0, duration_ms: 1 }));
`;
const fakeRun = (args, env = {}) => {
	const llm = { 'evals/demo/case-0/graders/g.md': '---\ntype: llm\n---\n\nPASS if good.\n', 'evals/demo/case-1/graders/g.md': '---\ntype: regex\npattern: good\n---\n' };
	const dir = repo({ ...good('demo'), ...llm, 'bin/claude': FAKE });
	run(dir, 'chmod', ['+x', 'bin/claude']);
	return node(dir, 'scripts/eval.mjs', args, { env: { PATH: `${dir}/bin:${process.env.PATH}`, ...env } });
};

test('a full run compares both sides and decides', () => {
	const r = fakeRun(['demo', '--runs', '1']);
	assert.equal(r.code, 0, r.out);
	assert.match(r.out, /case-0: 0\.00 without, 1\.00 with/);
	assert.match(r.out, /-> MERGE/);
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
