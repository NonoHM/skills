/**
 * The ONE definition of a private reference: patterns, allow-lists, matcher, redaction and the
 * planted sample. Every guard imports this file, so no guard can go blind alone.
 *
 * This file is itself scanned, so no pattern may match its own source, and every planted positive
 * is assembled at run time.
 *
 * Project-specific words (names, codenames, hostnames) go in `.private-terms`, one per line, at the
 * repository root. Keep that file gitignored: a tracked denylist publishes what it protects.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const PATTERNS = {
	// An address with a path. The bare word in prose is not an address and is not matched.
	'claude-link': /claude[.]ai[/][A-Za-z0-9_-]/gi,
	'home-path':
		/(?:(?<![\w.-])|(?<=(?<![\w.-])\/(?:mnt\/[a-z]|[a-z]|var)))\/(?:home|Users)\/[A-Za-z0-9._-]+|\b[A-Za-z]:(?:\\{1,2}|\/)[Uu][Ss][Ee][Rr][Ss](?:\\{1,2}|\/)/g,
	// Linear by construction: the lookbehind lets a match start only where a run starts, and every
	// quantifier is bounded. An unanchored version took 29.5 s on 200 000 letters with no "@".
	email:
		/(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63}){0,8}\.[A-Za-z]{2,24}/g,
	// Inline tags that make a secret scanner skip its line while the run still reports clean.
	'scanner-bypass': /gitleaks[:]allow|trufflehog[:]ignore/gi,
	// Shape only; `COUNTS` keeps a candidate that passes the ISO 13616 mod-97 check.
	iban: /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]){11,30}\b/g,
	// Rendering an outside image makes every reader's client fetch a URL that can carry data.
	'external-image':
		/!\[[^\]\n]{0,300}\]\(\s{0,10}<?https?:\/\/[^)\s>]{1,2000}|<img\b[^>\n]{0,500}\bsrc\s{0,5}=\s{0,5}["']?https?:\/\/[^"'\s>]{1,2000}/gi
};

/** Published by design. A project adds its own exact strings in `.leak-allow`. */
export const PUBLIC_ADDRESSES = [
	'noreply@anthropic.com', // commit trailer, reaches nobody
	'support@github.com', // trailer written by Dependabot
	'noreply@github.com'
];
export const EXAMPLE_IBANS = ['DE89370400440532013000', 'GB82WEST12345698765432']; // published examples
export const IMAGE_HOSTS = ['github.com', '.githubusercontent.com', 'img.shields.io'];

const RESERVED = /(^|\.)(example\.(com|org|net)|[a-z0-9-]+\.(test|example|invalid|localhost|local|internal|lan))$/i;

/** Account lengths by country (ISO 13616 registry). A country missing here is not detected. */
const IBAN_LENGTHS = Object.fromEntries(
	(
		'AD24 AE23 AL28 AT20 AZ28 BA20 BE16 BG22 BH22 BR29 BY28 CH21 CR22 CY28 CZ24 DE22 DK18 DO28 ' +
		'EE20 EG29 ES24 FI18 FO18 FR27 GB22 GE22 GI23 GL18 GR27 GT28 HR21 HU28 IE22 IL23 IQ23 IS26 ' +
		'IT27 JO30 KW30 KZ20 LB28 LC32 LI21 LT20 LU20 LV21 MC27 MD24 ME22 MK19 MR27 MT31 MU30 NL18 ' +
		'NO15 PK24 PL28 PS29 PT25 QA29 RO24 RS22 SA24 SC31 SE24 SI19 SK24 SM27 ST25 SV28 TL23 TN24 ' +
		'TR26 UA29 VA22 VG24 XK20 '
	)
		.trim()
		.split(' ')
		.map((e) => [e.slice(0, 2), Number(e.slice(2))])
);

/** The IBAN a candidate starts with, or null: right length for its country and mod-97 check. @param {string} candidate */
function validIban(candidate) {
	const s = candidate.replace(/ /g, '');
	const length = IBAN_LENGTHS[s.slice(0, 2)];
	if (!length || s.length < length) return null;
	const iban = s.slice(0, length);
	let r = 0;
	for (const c of iban.slice(4) + iban.slice(0, 4))
		for (const d of String(parseInt(c, 36))) r = (r * 10 + Number(d)) % 97;
	return r === 1 ? iban : null;
}

/** @type {Record<string, (match: string) => boolean>} */
const COUNTS = {
	email: (m) => {
		const a = m.toLowerCase();
		const domain = a.slice(a.lastIndexOf('@') + 1);
		// An ssh remote and a retina image name have the shape of an address and are not one.
		if (a.startsWith('git@') || /^\d+x\.(png|jpe?g|webp|gif|avif|svg)$/.test(domain)) return false;
		return !PUBLIC_ADDRESSES.includes(a) && !RESERVED.test(domain) && domain !== 'users.noreply.github.com';
	},
	iban: (m) => {
		const iban = validIban(m);
		return iban !== null && !EXAMPLE_IBANS.includes(iban);
	},
	'external-image': (m) => {
		try {
			const host = new URL(/https?:\/\/[^)\s>"']+/i.exec(m)?.[0] ?? '').host.toLowerCase();
			return !IMAGE_HOSTS.some((h) => (h.startsWith('.') ? host.endsWith(h) : host === h));
		} catch {
			return true;
		}
	}
};

/** Undo the encodings a reference hides behind. Never adds or removes a line break. @param {string} text */
function decoded(text) {
	let out = text;
	for (let pass = 0; pass < 3; pass++) {
		const before = out;
		/** @param {number} n */
		const char = (n) => (n === 10 || n === 13 || n > 0x10ffff ? ' ' : String.fromCodePoint(n));
		out = out
			.replace(/\0/g, '')
			.replace(/\\u([0-9A-Fa-f]{4})/g, (_, h) => char(parseInt(h, 16)))
			.replace(/\\([!-/:-@[-`{-~])/g, '$1')
			.replace(/%([0-9A-Fa-f]{2})/g, (_, h) => char(parseInt(h, 16)))
			.replace(/&#(\d{1,7});/g, (_, d) => char(Number(d)))
			.replace(/&#[xX]([0-9A-Fa-f]{1,6});/g, (_, h) => char(parseInt(h, 16)));
		if (out === before) break;
	}
	return out;
}

/** @param {string} text */
const lines = (text) =>
	text
		.split('\n')
		.map((l) => l.trim())
		.filter((l) => l && !l.startsWith('#'));

/**
 * The private terms: the PRIVATE_TERMS variable (a CI secret), else `.private-terms` in the MAIN
 * checkout, because the file is gitignored and a linked worktree does not have it. Returns null when
 * there is neither, so a caller can say so instead of reporting clean.
 */
export function loadTerms(cwd = process.cwd()) {
	if (process.env.PRIVATE_TERMS) return lines(process.env.PRIVATE_TERMS);
	const git = spawnSync('git', ['rev-parse', '--git-common-dir'], { cwd, encoding: 'utf8' });
	const root = git.status === 0 ? dirname(resolve(cwd, git.stdout.trim())) : cwd;
	const file = [join(root, '.private-terms'), join(cwd, '.private-terms')].find((f) => existsSync(f));
	return file ? lines(readFileSync(file, 'utf8')) : null;
}

/** Exact strings a project accepts to publish, one per line in the tracked `.leak-allow`. */
export function loadAllowed(cwd = process.cwd()) {
	const git = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8' });
	const file = join(git.status === 0 ? git.stdout.trim() : cwd, '.leak-allow');
	return existsSync(file) ? lines(readFileSync(file, 'utf8')) : [];
}
export const NO_TERMS = 'WARNING: no .private-terms file, so names and codenames were NOT checked.';

/**
 * @typedef {{ kind: string, line: number, match: string }} Finding
 * @param {string} text
 * @param {{ terms?: string[] | null, allowed?: string[] }} options
 * @returns {Finding[]}
 */
export function findPrivate(text, { terms, allowed = [] } = {}) {
	const found = new Map();
	for (const copy of new Set([text, decoded(text)])) {
		/** @param {number} i */
		const at = (i) => copy.slice(0, i).split('\n').length;
		/** @param {string} kind @param {RegExpMatchArray} m */
		const keep = (kind, m) => {
			if (allowed.includes(m[0])) return;
			const line = at(m.index ?? 0);
			found.set(`${kind}:${line}:${m[0]}`, { kind, line, match: m[0] });
		};
		for (const [kind, pattern] of Object.entries(PATTERNS)) {
			for (const m of copy.matchAll(pattern)) if (!COUNTS[kind] || COUNTS[kind](m[0])) keep(kind, m);
		}
		for (const term of terms ?? []) {
			const safe = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
			for (const m of copy.matchAll(new RegExp(safe, 'gi'))) keep('private-term', m);
		}
	}
	return [...found.values()];
}

/** Safe to print in a public log or a model's context. @param {Finding} finding */
export const redact = ({ kind, line, match }) => `${kind} at line ${line}: ${match.slice(0, 3)}... (${match.length} chars)`;

/** One planted positive per kind, assembled here so this source stays clean. */
export function planted() {
	return {
		'claude-link': 'see claude.a' + 'i/code/session_x',
		'home-path': 'open /ho' + 'me/alice/notes',
		email: 'write to jane.doe' + '@mail-provider.com',
		'scanner-bypass': '# gitleaks' + ':allow',
		iban: 'pay FR14 2004 1010 0505 ' + '0001 3M02 606',
		'external-image': '![x](https:' + '//collector.site/p.png)'
	};
}

/** Throws unless every kind fires on its planted sample and a clean text stays silent. */
export function calibrate() {
	for (const [kind, sample] of Object.entries(planted()))
		if (!findPrivate(sample).some((f) => f.kind === kind)) throw new Error(`calibration: ${kind} did not fire`);
	const clean = 'jane@example.test, DE89370400440532013000, the /home route, a claude.ai session';
	const noise = findPrivate(clean);
	if (noise.length) throw new Error(`calibration: clean text fired ${noise.map((f) => f.kind)}`);
	return Object.keys(planted()).length;
}
