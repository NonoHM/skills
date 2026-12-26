import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calibrate, findPrivate, planted } from '../hooks/patterns.ts';
import { commit, node, repo, run, write } from './helpers.ts';

const { email, 'home-path': homePath } = planted();
const scan = (dir: string, ...args: string[]) => node(dir, 'scripts/scan.ts', args);

test('every pattern fires on its planted sample and stays silent on clean text', () => {
	assert.equal(calibrate(), 6);
});

test('an accepted string is silent, another of the same kind is not', () => {
	const address = email.split(' ').at(-1) ?? '';
	assert.equal(findPrivate(email, { allowed: [address] }).length, 0);
	assert.equal(findPrivate(`${email} x${address}`, { allowed: [address] }).length, 1);
});

test('home paths are found behind a mount point too', () => {
	for (const p of ['/mnt/c/Us' + 'ers/alice/x', '/c/Us' + 'ers/alice/x', '/var/ho' + 'me/alice/x', '~/x'])
		assert.equal(findPrivate(`see ${p}`).length, p === '~/x' ? 0 : 1, p);
	assert.equal(findPrivate('docs/ho' + 'me/page.md and https://a.test/ho' + 'me/x').length, 0);
});

test('--require-terms refuses to vouch without a names list', () => {
	const dir = repo();
	assert.equal(node(dir, 'scripts/scan.ts', ['--require-terms', '--tree']).code, 0);
	assert.equal(node(dir, 'scripts/scan.ts', ['--require-terms', '--tree'], { env: { PRIVATE_TERMS: '' } }).code, 2);
	assert.equal(node(dir, 'scripts/scan.ts', ['--tree'], { env: { PRIVATE_TERMS: '' } }).code, 0);
});

test('--tree reads tracked files and their names', () => {
	const dir = repo();
	assert.equal(scan(dir, '--tree').code, 0);
	commit(dir, { 'a.md': `${homePath}\n` }, 'x');
	assert.equal(scan(dir, '--tree').code, 1);
	const named = repo();
	commit(named, { 'acme-secret.md': 'x\n' }, 'x');
	assert.equal(scan(named, '--tree').code, 1);
});

test('--staged reads added lines only', () => {
	const dir = repo({ 'a.md': `${homePath}\n` });
	write(dir, { 'a.md': 'clean\n' });
	run(dir, 'git', ['add', '-A']);
	assert.equal(scan(dir, '--staged').code, 0);
	write(dir, { 'b.md': 'ACME-Secret\n' });
	run(dir, 'git', ['add', '-A']);
	assert.equal(scan(dir, '--staged').code, 1);
});

test('--range finds a leak added then removed, a leak in a message, and a private author address', () => {
	const removed = repo();
	commit(removed, { 'a.md': `${homePath}\n` }, 'add');
	commit(removed, { 'a.md': 'clean\n' }, 'remove');
	assert.equal(scan(removed, '--tree').code, 0);
	assert.equal(scan(removed, '--range', 'main..feature').code, 1);

	const message = repo();
	commit(message, { 'a.md': 'x\n' }, 'work for acme-secret');
	assert.equal(scan(message, '--range', 'main..feature').code, 1);

	const author = repo();
	commit(author, { 'a.md': 'x\n' }, 'x', { GIT_AUTHOR_EMAIL: email.split(' ').at(-1) ?? '' });
	assert.equal(scan(author, '--range', 'main..feature').code, 1);

	const clean = repo();
	commit(clean, { 'a.md': 'x\n' }, 'x');
	assert.equal(scan(clean, '--range', 'main..feature').code, 0);
});

test('reading nothing is an error, not a clean result', () => {
	const dir = repo();
	assert.equal(scan(dir).code, 2);
	assert.equal(scan(dir, 'missing.md').code, 2);
	assert.equal(scan(dir, '--range', 'main..nowhere').code, 2);
});

test('a finding is redacted', () => {
	const dir = repo();
	write(dir, { 'body.md': 'acme-secret' });
	const r = scan(dir, 'body.md');
	assert.equal(r.code, 1);
	assert.ok(!r.out.includes('acme-secret'));
});

test('--range is not blinded by a message that looks like a patch, a binary mark, or a merge', () => {
	const message = repo();
	commit(message, { 'a.md': 'x\n' }, 'one');
	commit(message, { 'a.md': 'y\n' }, 'two\n\n- done for acme-secret');
	assert.equal(scan(message, '--range', 'main..feature').code, 1);

	const binary = repo({ '.gitattributes': '*.md binary\n' });
	commit(binary, { 'a.md': `${homePath}\n` }, 'x');
	assert.equal(scan(binary, '--range', 'main..feature').code, 1);

	const merge = repo();
	commit(merge, { 'a.md': 'x\n' }, 'x');
	run(merge, 'git', ['switch', '-q', 'main']);
	commit(merge, { 'b.md': 'x\n' }, 'y');
	run(merge, 'git', ['merge', '-q', '--no-commit', 'feature']);
	commit(merge, { 'c.md': 'acme-secret\n' }, 'merge');
	commit(merge, { 'c.md': 'clean\n' }, 'clean');
	assert.equal(scan(merge, '--range', 'feature..main').code, 1);
});
