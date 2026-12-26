import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const ENV = {
	...process.env,
	GIT_CONFIG_GLOBAL: '/dev/null',
	GIT_AUTHOR_NAME: 'dev',
	GIT_AUTHOR_EMAIL: 'dev@users.noreply.github.com',
	GIT_COMMITTER_NAME: 'dev',
	GIT_COMMITTER_EMAIL: 'dev@users.noreply.github.com',
	PRIVATE_TERMS: 'acme-secret'
};

type Options = { input?: string; env?: Record<string, string> };
type Files = Record<string, string>;

export function run(cwd: string, cmd: string, args: string[], { input, env }: Options = {}) {
	const r = spawnSync(cmd, args, { cwd, input, encoding: 'utf8', env: { ...ENV, ...env } });
	return { code: r.status, out: r.stdout + r.stderr };
}

export const node = (cwd: string, script: string, args: string[], opts?: Options) => run(cwd, process.execPath, [join(ROOT, script), ...args], opts);

export function write(dir: string, files: Files) {
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), text);
	}
}

/** A throwaway repository on branch `feature`, with one commit on `main`. */
export function repo(files: Files = { 'README.md': 'hello\n' }) {
	const dir = mkdtempSync(join(tmpdir(), 'skills-test-'));
	run(dir, 'git', ['init', '-q', '-b', 'main']);
	commit(dir, files, 'init');
	run(dir, 'git', ['switch', '-q', '-c', 'feature']);
	return dir;
}

export function commit(dir: string, files: Files, message: string, env?: Options['env']) {
	write(dir, files);
	run(dir, 'git', ['add', '-A']);
	return run(dir, 'git', ['commit', '-q', '--no-gpg-sign', '-m', message], { env });
}
