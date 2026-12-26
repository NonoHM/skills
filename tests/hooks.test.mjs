import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { planted } from '../hooks/patterns.mjs';
import { ROOT, commit, node, repo, run, write } from './helpers.mjs';

const { email } = planted();
const input = (command, cwd) => ({ input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd }) });
const shell = (hook, command, cwd) => run(cwd, 'bash', [join(ROOT, 'hooks', hook)], input(command, cwd)).code;
const leak = (command, cwd) => {
	const r = node(cwd, 'hooks/leak-guard.mjs', [], input(command, cwd));
	// A block for a finding and a block for a failed read are told apart.
	return { ...r, code: r.code === 2 && !r.out.includes('Private reference') ? 'unreadable' : r.code };
};

const table = (name, hook, dir, rows) =>
	test(name, () => {
		for (const [code, command] of rows) assert.equal(shell(hook, command, dir), code, command);
	});

table('push guard', 'block-push-main.sh', repo(), [
	[0, 'git push -u origin feature'],
	[0, "git commit -m 'never push to main'"],
	[0, 'ls'],
	[2, 'git push origin main'],
	[2, 'git push origin feature:main'],
	[2, 'cd x && git push origin HEAD:refs/heads/main'],
	[2, 'git push'],
	[2, 'git push --force origin feature'],
	[2, 'git push origin +feature'],
	[2, 'git push --all origin']
]);

table('hook bypass guard', 'block-hook-bypass.sh', repo(), [
	[0, "git commit -m 'fix: x'"],
	[0, 'ls .git/hooks'],
	[0, 'git commit -m x && git log -n 5'],
	[0, 'gh pr merge 12 --squash'],
	[2, 'git commit --no-verify -m x'],
	[2, 'git commit -nm x'],
	[2, 'SKIP=gitleaks git commit -m x'],
	[2, 'rm .git/hooks/pre-commit'],
	[2, 'git config core.hooksPath /dev/null'],
	[2, 'gh pr merge 12 --squash --admin']
]);

test('leak guard ignores commands that publish nothing', () => {
	const dir = repo();
	assert.equal(leak(`echo ${email}`, dir).code, 0);
	assert.equal(leak('git status', dir).code, 0);
});

test('leak guard reads the text and the body file of a GitHub write', () => {
	const dir = repo();
	assert.equal(leak('gh pr create --title "Add x" --body "clean"', dir).code, 0);
	assert.equal(leak('gh pr create --title "Add acme-secret" --body x', dir).code, 2);
	write(dir, { 'body.md': email, 'ok.md': 'clean' });
	assert.equal(leak('gh pr create --title x --body-file body.md', dir).code, 2);
	assert.equal(leak('gh pr edit 3 --body-file=body.md', dir).code, 2);
	assert.equal(leak('gh issue comment 3 -F "body.md"', dir).code, 2);
	assert.equal(leak('gh pr create --title x --body-file ok.md', dir).code, 0);
	assert.equal(leak('gh pr create --title x --body-file missing.md', dir).code, 'unreadable');
});

test('leak guard accepts a path used as a location', () => {
	const dir = repo();
	write(dir, { 'ok.md': 'clean' });
	const home = '/ho' + 'me/alice/x';
	assert.equal(leak(`cd ${home} && gh pr list`, dir).code, 0);
	assert.equal(leak(`cd ${dir} && gh pr create --title x --body-file ${dir}/ok.md`, '/').code, 0);
});

test('leak guard reads the commits a push would publish', () => {
	const dir = repo();
	commit(dir, { 'a.md': 'clean\n' }, 'x');
	assert.equal(leak('git push -u origin feature', dir).code, 0);
	commit(dir, { 'a.md': `${email}\n` }, 'x');
	assert.equal(leak('git push -u origin feature', dir).code, 2);
	assert.equal(leak(`git -C ${dir} push -u origin feature`, '/').code, 2);
	assert.equal(leak(`cd ${dir} && git push -u origin feature`, '/').code, 2);
});

test('leak guard blocks on unreadable input', () => {
	assert.equal(node(ROOT, 'hooks/leak-guard.mjs', [], { input: 'not json' }).code, 2);
});

test('every registered hook exists and blocks when it fails', () => {
	const { hooks } = JSON.parse(readFileSync(join(ROOT, 'hooks/hooks.json'), 'utf8'));
	const all = hooks.PreToolUse.flatMap((h) => h.hooks);
	assert.equal(all.length, 3);
	for (const h of all) {
		assert.equal(h.onFailure, 'block');
		readFileSync(h.args[0].replace('${CLAUDE_PLUGIN_ROOT}', ROOT));
	}
});
