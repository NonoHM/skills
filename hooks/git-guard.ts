#!/usr/bin/env node
// PreToolUse hook on Bash: refuses a push to the default branch, a forced push, and the ways around git
// hooks and branch protection. Exit 2 blocks, and so does any error here.
// It reads known command forms, not every shell program: variables, aliases and other interpreters are
// not resolved. Keep the rule in the project instructions and the protection on the server.
// The protection of the branch on the server is the barrier; this only saves a round trip.
// It fails safe: a commit message that quotes a push to main is blocked too.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parse } from './shell.ts';

const block = (why: string): never => {
	console.error(`git-guard: BLOCKED. ${why}`);
	process.exit(2);
};

/**
 * Simple commands of a shell line, with quotes and backslashes removed and paths normalised. Quoted
 * text is split too, so `bash -c 'git push'` is read.
 */
const segments = (command: string) =>
	command
		.replace(/\\\n/g, '')
		// The "&" of 2>&1 or &> is a redirection, not the end of a command.
		.split(/&&|\|\||\$\(|[;|(){}`\n]|(?<![<>])&(?!>)/)
		.map((s) => s.replace(/["'\\]/g, '').replace(/\/(\.?\/)+/g, '/').trim())
		.filter(Boolean);

/** The same commands read as the shell does, a quoted word staying one word. Quoted commands are read in turn. */
const asWords = (command: string): string[] =>
	parse(command).commands.flatMap((words) => [words.map((w) => w.replace(/\s/g, '_')).join(' '), ...words.filter((w) => /\s/.test(w)).flatMap(asWords)]);

const git = (dir: string, ...args: string[]) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).stdout?.trim() ?? '';

// Between git and push: options with any value, spaces included. Not a command that carries text.
const PUSH = /(?:^|[^\w-])git(?:\s+-(?:(?!\s(?:commit|tag|notes|log|grep|merge|config)\s).)*?)?\s+push(?=\s|$)/;
const TAKES_VALUE = /^(-o|--push-option|--repo|--receive-pack|--exec)$/;

/** Why this push is refused, or undefined. */
function refusedPush(segment: string, branch: string, main: string): string | undefined {
	if (/(^|\s)(-c|--config-env)[\s=]|GIT_CONFIG_/.test(segment)) return 'No git config on a push line (-c, --config-env, GIT_CONFIG_*): it can send the branch to main.';
	const words = segment.slice((PUSH.exec(segment)?.index ?? 0) + (PUSH.exec(segment)?.[0].length ?? 0)).split(/\s+/).filter(Boolean);
	const targets: string[] = [];
	let tags = false;
	for (let i = 0; i < words.length; i++) {
		const word = words[i];
		const redirection = /^(?:\d*|&)[<>]+&?(.*)$/.exec(word);
		if (redirection) i += redirection[1] ? 0 : 1;
		else if (TAKES_VALUE.test(word)) i++;
		// git accepts the start of a long option: --forc, --mirr.
		else if (/^--fo|^\+|^-[^-]*f/.test(word)) return 'Forced push.';
		else if (/^--(m|al|b)/.test(word)) return `${word} also pushes main. Push your branch only.`;
		else if (word === '--tags') tags = true;
		else if (!word.startsWith('-')) targets.push(word);
	}
	const refs = targets.slice(1);
	for (const ref of refs) {
		// A closed list: <branch> or <source>:<branch>. Not HEAD, @, ":", a pattern or @{u}: the folder decides those.
		if (!/^[\w./-]+(:[\w./-]+)?$/.test(ref) || ref === 'HEAD') return `Push target not recognised (${ref}). Accepted: <branch> or <source>:<branch>, never main.`;
		// git completes heads/main and refs/main.
		const to = ref.replace(/^.*:/, '').replace(/^refs\//, '').replace(/^heads\//, '');
		if (['main', 'master', main].includes(to)) return `Never push to ${to}. Push a branch and open a pull request.`;
	}
	if (/^(refs\/heads\/)?(main|master)$/.test(targets[0] ?? '')) return 'Never push to main. Push a branch and open a pull request.';
	if (!refs.length && !tags) {
		// A simple name only: it can come from a pull request author, and the model copies the hint.
		const name = /^[\w./-]+$/.test(branch) && !['HEAD', 'main', 'master', main].includes(branch) ? branch : '<branch>';
		return `Name the branch to push, for example: git push -u origin ${name} (never main).`;
	}
}

/** Push settings of the session folder that change where a named branch goes. */
function refusedConfig(dir: string): string | undefined {
	const mode = git(dir, 'config', '--get', 'push.default');
	if (/^(upstream|tracking)$/.test(mode)) return `push.default=${mode} can send your branch to main. Find it with git config --show-origin push.default, then unset it at the same level.`;
	if (git(dir, 'config', '--get-regexp', '^remote\\..*\\.push$')) return 'A remote.<name>.push rule rewrites push destinations. Remove it with git config --unset <key>.';
}

const REINSTALL = "Reinstall the hooks with the project's setup command.";

/** Why this command is refused as a way around the hooks, or undefined. */
function refusedBypass(segment: string): string | undefined {
	if (/>\s*\S*\.git\/hooks/.test(segment)) return `Writing into .git/hooks replaces the hooks. ${REINSTALL}`;
	const words = segment.split(/\s+/);
	const has = (...names: string[]) => words.some((w) => names.includes(basename(w)));
	// These carry text, so a word in them is not an action.
	if (!['git', 'echo', 'printf'].includes(basename(words[0]))) {
		if (has('uninstall') && (has('pre-commit') || segment.includes('pre_commit'))) return 'pre-commit uninstall disables the secret scan and the commit hooks.';
		const changes =
			has('rm', 'mv', 'ln', 'chmod', 'chown', 'truncate', 'install', 'dd', 'tee', 'shred', 'unlink') ||
			(has('find') && has('-delete', '-exec')) ||
			(has('sed') && words.some((w) => w.startsWith('-i'))) ||
			(has('cp', 'rsync') && (words.at(-1)?.includes('.git/hooks') || /(-t|--target-directory)[=\s]\S*\.git\/hooks/.test(segment)));
		if (segment.includes('.git/hooks') && changes) return `Changing .git/hooks disables or replaces the hooks. ${REINSTALL}`;
	}
	if (/(^|[\s/])gh\s(.*\s)?pr\s+merge\s(.*\s)?--admin/.test(segment)) return 'An admin merge bypasses the branch protection. Stop at green and tell the owner.';
}

/** The same, for a line that calls git somewhere. */
function refusedGitBypass(segment: string): string | undefined {
	if (segment.includes('--no-veri')) return '--no-verify bypasses the hooks. Fix the finding or ask the owner.';
	if (/(^|[^\w-])commit(\s+\S+)*\s+-[a-zA-Z]*n[a-zA-Z]*(\s|$)/.test(segment)) return 'git commit -n bypasses the hooks.';
	if (/(^|\s)(SKIP|PRE_COMMIT_ALLOW_NO_CONFIG|GITLEAKS_CONFIG|GITLEAKS_CONFIG_TOML)=/.test(segment)) return 'A variable that disables or replaces a hook or the secret scan config.';
	if (/core\.hookspath/i.test(segment)) return 'Changing core.hooksPath disables the hooks.';
}

try {
	const { tool_input, cwd } = JSON.parse(readFileSync(0, 'utf8'));
	if (typeof tool_input.command !== 'string') throw new Error('no command');
	const dir = cwd ?? process.env.CLAUDE_PROJECT_DIR ?? '.';
	// Both readings, so that the second can only add a refusal.
	const parts = [...segments(tool_input.command), ...asWords(tool_input.command)];
	const callsGit = parts.some((s) => /(^|[^\w-])git(\s|$)/.test(s));
	for (const s of parts) {
		const why = refusedBypass(s) ?? (callsGit ? refusedGitBypass(s) : undefined);
		if (why) block(why);
	}
	const pushes = parts.filter((s) => PUSH.test(s));
	if (pushes.length) {
		const branch = git(dir, 'rev-parse', '--abbrev-ref', 'HEAD');
		const main = git(dir, 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD').replace(/^origin\//, '') || 'main';
		const why = pushes.map((s) => refusedPush(s, branch, main)).find(Boolean) ?? refusedConfig(dir);
		if (why) block(why);
		if (['main', 'master', main].includes(branch)) block(`You are on ${branch}. Create a branch before pushing.`);
	}
} catch (e) {
	block(`Unreadable command: ${e instanceof Error ? e.message : e}`);
}
