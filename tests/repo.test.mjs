import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commit, node, repo, run } from './helpers.mjs';

const skill = (name, description = '"Does x. Use when y."', body = 'Do x.\n') =>
	`---\nname: ${name}\ndescription: ${description}\n---\n\n${body}`;
const evals = (name, n = 3) =>
	Object.fromEntries(
		Array.from({ length: n }, (_, i) => [
			[`evals/${name}/case-${i}/prompt.md`, `---\ntags: [${name}]\n---\nGo.\n`],
			[`evals/${name}/case-${i}/graders/g.md`, '---\ntype: regex\npattern: x\n---\n']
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

test('a run that fails to write its result does not reuse the previous one', () => {
	const dir = repo({ ...good('demo'), 'evals/results/demo.json': result([[1, 0.6]])['r.json'], 'bin/claude': '#!/bin/sh\nexit 1\n' });
	run(dir, 'chmod', ['+x', 'bin/claude']);
	assert.equal(node(dir, 'scripts/eval.mjs', ['demo'], { env: { PATH: `${dir}/bin:${process.env.PATH}` } }).code, 2);
});

test('the gate refuses a run it cannot trust', () => {
	const odd = (key) => ({ 'r.json': JSON.stringify({ cases: [{ name: 'c', aggregates: { score: 1, delta: 1 }, arms: { with: [{}], without: [{ [key]: true }] } }] }) });
	assert.equal(gate(odd('aborted')), 2);
	assert.equal(gate(odd('skippedPaidGraders')), 2);
	assert.equal(gate(result([[1, 0.5]], { partial: true })), 2);
	assert.equal(gate(result([])), 2);
	assert.equal(gate(result([[1, undefined]])), 2, 'no comparison');
	assert.equal(gate(result([[1, 0.5, 'timed out']])), 2, 'a run ended in error');
});
