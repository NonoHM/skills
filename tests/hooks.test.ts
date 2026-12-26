import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { planted } from '../hooks/patterns.ts';
import { ROOT, commit, node, repo, run, write } from './helpers.ts';

const { email } = planted();
const input = (command: string, cwd: string) => ({ input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd }) });
const guard = (command: string, cwd: string) => node(cwd, 'hooks/git-guard.ts', [], input(command, cwd)).code;
const leak = (command: string, cwd: string) => {
	const r = node(cwd, 'hooks/leak-guard.ts', [], input(command, cwd));
	// A block for a finding and a block for a failed read are told apart.
	return { ...r, code: r.code === 2 && !r.out.includes('Private reference') ? 'unreadable' : r.code };
};

const table = (name: string, dir: string, rows: [code: number, command: string][]) =>
	test(name, () => {
		const wrong = rows.filter(([code, command]) => guard(command, dir) !== code);
		assert.deepEqual(wrong, []);
	});

table('push guard', repo(), [
	[0, 'git push -u origin feature'],
	[0, "git commit -m 'never push to main'"],
	[0, 'ls'],
	[2, 'git push origin main'],
	[2, 'git push origin feature:main'],
	[2, 'cd x && git push origin HEAD:refs/heads/main'],
	[2, 'git push'],
	[2, 'git push --force origin feature'],
	[2, 'git push origin +feature'],
	[2, 'git push --all origin'],
	[2, 'git push origin main # then push'],
	[2, 'git push \\\n  origin main'],
	[2, 'git push origin ma\\\nin'],
	[2, 'git push --forc origin feature'],
	[2, 'git push --mirr origin feature'],
	[0, 'git push origin feature > out.txt 2>&1'],
	[0, 'git push --tags origin'],
	[2, 'git push -c a=b origin feature'],
	[2, 'git push origin HEAD'],
	[2, 'git push origin heads/main'],
	[2, "bash -c 'git push origin main'"],
	// A redirection does not end the command.
	[2, 'git push origin feature 2>&1 main'],
	[2, 'git push origin feature 2>&1 --force'],
	[2, 'git push origin feature &> out.txt main'],
	[0, 'git push origin feature >& out.txt'],
	[0, 'git push origin feature 2>&1 | tail -3'],
	// A quoted value of a global option can hold spaces and separators.
	[2, 'git -C "my dir" push origin main'],
	[2, "git -C 'a (b) & c' push origin main"],
	[2, 'git -C my\\ dir push origin main'],
	[2, 'git -c "user.name=A B" push origin main'],
	[2, 'git \\\n -C "my dir" push origin main'],
	[2, '"git" -C "my dir" push origin main'],
	[2, 'g\\it -C "my dir" push origin main'],
	[2, `bash -c "git -C 'my dir' push origin main"`],
	[2, `sh -c 'bash -c "git -C \\"my dir\\" push origin main"'`],
	[2, 'out="$(git -C "my dir" push origin main)"'],
	[2, 'bash <<EOF\ngit -C "my dir" push origin main\nEOF'],
	[2, `bash <<< 'git -C "my dir" push origin main'`],
	[0, 'out="$(git -C "my dir" push origin feature)"'],
	[0, 'git -C "my dir" push origin feature'],
	[0, 'git -C "my dir" commit -m "never push to main"']
]);

table('hook bypass guard', repo(), [
	[0, "git commit -m 'fix: x'"],
	[0, 'ls .git/hooks'],
	[0, 'git commit -m x && git log -n 5'],
	[0, 'gh pr merge 12 --squash'],
	[2, 'git commit --no-verify -m x'],
	[2, 'git commit -nm x'],
	[2, 'git commit --no-ver"ify" -m x'],
	[2, 'git commit \\\n  -n -m x'],
	[2, 'SKIP=gitleaks git commit -m x'],
	[2, 'rm .git/hooks/pre-commit'],
	[2, 'git config core.hooksPath /dev/null'],
	[2, 'gh pr merge 12 --squash --admin'],
	[0, 'cp .git/hooks/a b'],
	[2, 'cp a .git/hooks/'],
	[2, 'echo x > .git/hooks/pre-commit'],
	[2, 'pre-commit uninstall'],
	[2, '"git" commit --no-verify'],
	[2, 'g\\it commit -n -m x'],
	[2, "'git' config core.hooksPath /dev/null"],
	[2, 'git commit -m x 2>&1 -n'],
	[2, 'gh pr merge 12 2>&1 --admin']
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

test('leak guard reads the branch that is pushed, not the one checked out', () => {
	const dir = repo();
	commit(dir, { 'a.md': `${email}\n` }, 'x');
	run(dir, 'git', ['switch', '-q', 'main']);
	assert.equal(leak('git push origin feature', dir).code, 2);
	assert.equal(leak('git push origin feature:other 2>&1 | tail -3', dir).code, 2);
	assert.equal(leak('git push origin HEAD:other', dir).code, 0);
	assert.equal(leak('git push origin nowhere', dir).code, 'unreadable');
});

test('leak guard uses the folder in effect when the command publishes', () => {
	const leaky = repo();
	commit(leaky, { 'a.md': `${email}\n` }, 'x');
	const clean = repo();
	assert.equal(leak(`git push origin feature && cd ${clean}`, leaky).code, 2);
	assert.equal(leak(`(cd ${leaky} && git push origin feature)`, clean).code, 2);
	assert.equal(leak(`git -C ${clean} status; git push origin feature`, leaky).code, 2);
});

test('leak guard reads bodies given on stdin, by api field, or as release files', () => {
	const dir = repo();
	write(dir, { 'body.md': email, 'ok.md': 'clean' });
	assert.equal(leak(`gh pr create --title x --body-file - <<'EOF'\n${email}\nEOF`, dir).code, 2);
	assert.equal(leak("gh pr create --title x --body-file - <<'EOF'\nclean\nEOF", dir).code, 0);
	assert.equal(leak('cat body.md | gh pr create --title x --body-file -', dir).code, 'unreadable');
	assert.equal(leak('gh api repos/a/b/issues -F body=@body.md', dir).code, 2);
	assert.equal(leak('gh api repos/a/b/issues -f title=x -F body=@ok.md', dir).code, 0);
	assert.equal(leak('gh pr create --title x --body "$(cat body.md)"', dir).code, 'unreadable');
	assert.equal(leak(`gh pr create --title x --body "$(cat <<'EOF'\nclean\nEOF\n)"`, dir).code, 0);
});

test('leak guard keeps quoted text that looks like a flag or a move', () => {
	const dir = repo();
	const home = '/ho' + 'me/alice/x';
	assert.equal(leak(`gh pr create --title x --body "To reproduce: cd ${home} && npm test"`, dir).code, 2);
	assert.equal(leak('gh pr create --title x --body "Use grep -F foo"', dir).code, 0);
	assert.equal(leak('cd missing && gh pr create --title acme-secret --body x', dir).code, 2);
});

test('leak guard accepts a body written in the same command, after reading it', () => {
	const dir = repo();
	const cmd = (text: string) => `cat > b.md <<'EOF'\n${text}\nEOF\ngh pr create --title x --body-file b.md`;
	assert.equal(leak(cmd('clean'), dir).code, 0);
	assert.equal(leak(cmd(email), dir).code, 2);
	assert.equal(leak('echo x > b.md && gh pr create --title x --body-file b.md', dir).code, 'unreadable');
	assert.equal(leak('gh api repos/a/b > /ho' + 'me/alice/x.json', dir).code, 0);
});

test('leak guard cannot read a commit that does not exist yet', () => {
	const dir = repo();
	assert.equal(leak('git add -A && git commit -m x && git push -u origin feature', dir).code, 'unreadable');
	assert.equal(leak('cd "$(git rev-parse --show-toplevel)" && git push -u origin feature', dir).code, 0);
	run(dir, 'git', ['branch', 'acme-secret']);
	assert.equal(leak('git push origin acme-secret', dir).code, 2);
});

test('leak guard still reads a publishing command it cannot take apart', () => {
	const dir = repo();
	commit(dir, { 'a.md': `${email}\n` }, 'x');
	assert.equal(leak("bash -c 'git push origin feature'", dir).code, 2);
	assert.equal(leak('timeout 60 git push origin feature', dir).code, 2);
	assert.equal(leak('gh --repo a/b pr create --title acme-secret --body x', dir).code, 2);
	write(dir, { 'sub/b.md': 'clean' });
	assert.equal(leak('timeout 60 git push origin feature', join(dir, 'sub')).code, 2, 'from a subfolder');
	assert.equal(leak('git pu\\\nsh origin feature', dir).code, 2);
});

test('leak guard excludes only what the destination already has', () => {
	const dir = repo();
	commit(dir, { 'a.md': `${email}\n` }, 'x');
	run(dir, 'git', ['update-ref', 'refs/remotes/private/feature', 'HEAD']);
	assert.equal(leak('git push private feature', dir).code, 0);
	assert.equal(leak('git push public feature', dir).code, 2);
});

test('push guard refuses settings that send a named branch elsewhere, and the default branch', () => {
	const dir = repo();
	run(dir, 'git', ['config', 'push.default', 'upstream']);
	assert.equal(guard('git push origin feature', dir), 2);
	run(dir, 'git', ['config', '--unset', 'push.default']);
	run(dir, 'git', ['config', 'remote.origin.push', 'feature:main']);
	assert.equal(guard('git push origin feature', dir), 2);
	const onMain = repo();
	run(onMain, 'git', ['switch', '-q', 'main']);
	assert.equal(guard('git push origin feature', onMain), 2);
});

test('both guards block on unreadable input', () => {
	for (const hook of ['hooks/leak-guard.ts', 'hooks/git-guard.ts'])
		for (const input of ['not json', '{}', '{"tool_input":{}}']) assert.equal(node(ROOT, hook, [], { input }).code, 2, `${hook} ${input}`);
});

test('every registered hook exists and blocks when it fails', () => {
	type Hook = { command: string; onFailure: string; args?: string[] };
	const { hooks }: { hooks: { PreToolUse: { hooks: Hook[] }[] } } = JSON.parse(readFileSync(join(ROOT, 'hooks/hooks.json'), 'utf8'));
	const all = hooks.PreToolUse.flatMap((h) => h.hooks);
	assert.equal(all.length, 2);
	for (const h of all) {
		assert.equal(h.onFailure, 'block');
		// One string, run by a shell: Codex reads this file too and ignores `args`.
		assert.equal(h.args, undefined);
		const r = run(ROOT, 'sh', ['-c', h.command], { ...input('git push origin main', repo()), env: { CLAUDE_PLUGIN_ROOT: ROOT } });
		assert.ok(r.code === 2 || h.command.includes('leak-guard'), r.out);
		assert.doesNotMatch(r.out, /Cannot find|not found/);
	}
});
