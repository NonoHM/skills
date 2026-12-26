#!/usr/bin/env node
// Run the evals of one skill with and without the plugin, then decide.
//   eval.mjs <skill> [claude plugin eval options]
//   eval.mjs --gate <result.json>      decide again on a saved result
// Exit 0 gain, 1 no gain or a regression, 2 a run that proves nothing.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';

const GAIN = 0.1; // mean score gained over no skill
const DROP = -0.15; // one case may move by less than this from one run to the next
const SCORE = 0.7; // mean score with the skill

let [skill, file, ...options] = process.argv.slice(2);
if (skill !== '--gate') {
	if (!skill) {
		console.error('usage: eval.mjs <skill> | --gate <result.json>');
		process.exit(2);
	}
	options = process.argv.slice(3);
	mkdirSync('evals/results', { recursive: true });
	file = `evals/results/${skill}.json`;
	rmSync(file, { force: true });
	const args = ['plugin', 'eval', '.', '--tag', skill, '--scaffold', '--trust-plugin', '--no-publish', '-j', '4', '--json', file];
	const r = spawnSync('claude', [...args, ...options], { stdio: 'inherit' });
	if (![0, 1].includes(r.status)) process.exit(2);
}

let result;
try {
	result = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
	console.error(`CANNOT DECIDE: no result, ${e.message}`);
	process.exit(2);
}
const { partial, cases = [] } = result;
const expected = skill === '--gate' ? cases.length : readdirSync(`evals/${skill}`).length;
const runs = cases.flatMap((c) => [...(c.arms?.with ?? []), ...(c.arms?.without ?? [])]);
const untrusted =
	(partial && 'the suite did not finish') ||
	(!cases.length && 'no case ran') ||
	(cases.length !== expected && `${cases.length} cases ran, ${expected} expected`) ||
	(cases.some((c) => typeof c.aggregates?.delta !== 'number') && 'a case has no comparison with "no skill"') ||
	(runs.some((r) => r.aborted || r.skippedPaidGraders) && 'a run was stopped or not graded') ||
	(runs.some((r) => r.error) && `a run ended in error: ${runs.find((r) => r.error).error}`);
if (untrusted) {
	console.error(`CANNOT DECIDE: ${untrusted}`);
	process.exit(2);
}

const mean = (key) => cases.reduce((n, c) => n + c.aggregates[key], 0) / cases.length;
for (const { name, aggregates: a } of cases) console.log(`${name}: ${(a.score - a.delta).toFixed(2)} without, ${a.score.toFixed(2)} with`);
const worse = cases.filter((c) => c.aggregates.delta < DROP).map((c) => c.name);
const pass = mean('delta') >= GAIN && mean('score') >= SCORE && !worse.length;
console.log(`mean gain ${mean('delta').toFixed(2)}, mean score ${mean('score').toFixed(2)}, worse: ${worse.join(', ') || 'none'} -> ${pass ? 'MERGE' : 'DO NOT MERGE'}`);
process.exit(pass ? 0 : 1);
