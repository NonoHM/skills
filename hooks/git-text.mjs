import { spawnSync } from 'node:child_process';

/** Output of a git command, or an error: a failed read must never look like an empty one. */
export function git(args, cwd = process.cwd()) {
	const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
	if (r.status !== 0) throw new Error(`git ${args[0]} failed: ${(r.stderr || r.error?.message || '').split('\n')[0]}`);
	return r.stdout;
}

/** What a `git diff` or `git log -p` adds: messages, file names and "+" lines, not removed lines. */
export function outgoing([command, ...args], cwd) {
	const out = git([command, '--no-color', '--no-ext-diff', '-U0', ...args], cwd);
	let inHunk = false;
	return out
		.split('\n')
		.filter((line) => {
			if (line.startsWith('diff --git ')) inHunk = false;
			else if (line.startsWith('@@')) inHunk = true;
			return !(inHunk && line.startsWith('-'));
		})
		.join('\n');
}
