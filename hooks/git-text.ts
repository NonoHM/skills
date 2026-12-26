import { spawnSync } from 'node:child_process';

/** Output of a git command, or an error: a failed read must never look like an empty one. */
export function git(args: string[], cwd = process.cwd()): string {
	const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
	if (r.status !== 0) throw new Error(`git ${args[0]} failed: ${(r.stderr || r.error?.message || '').split('\n')[0]}`);
	return r.stdout;
}

/** File names and "+" lines of a patch. Binary-looking and merge changes included. */
function added(args: string[], cwd?: string) {
	let inHunk = false;
	return git([...args, '--no-color', '--no-ext-diff', '--no-textconv', '--text', '-U0'], cwd)
		.split('\n')
		.filter((line) => {
			if (line.startsWith('diff --git ')) inHunk = false;
			else if (line.startsWith('@@')) inHunk = true;
			return !(inHunk && line.startsWith('-'));
		})
		.join('\n');
}

export const staged = (cwd?: string) => added(['diff', '--cached'], cwd);

/** All that a push of these revisions publishes. Messages are read apart: one can look like a patch. */
export const published = (revisions: string[], cwd?: string, format = '%B') =>
	git(['log', `--format=${format}`, ...revisions, '--'], cwd) + added(['log', '-p', '-m', '--format=', ...revisions], cwd);
