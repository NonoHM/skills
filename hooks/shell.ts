/**
 * Simple commands of a shell line, as words without redirections, the heredoc bodies and the files
 * written. "\u0001" marks an expansion.
 */
export function parse(source: string) {
	const bodies: string[] = [];
	const keep = (body: string) => {
		bodies.push(body);
		return '';
	};
	const text = source
		.replace(/\\\n/g, '')
		.replace(/\$\(\s*cat\s+<<-?\s*(['"]?)(\w+)\1\n([\s\S]*?)\n?[ \t]*\2\s*\)/g, (_, q, tag, body) => keep(body))
		.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n([\s\S]*?)\n?[ \t]*\2(?=\n|$)/g, (_, q, tag, rest, body) => rest + keep(body));
	const commands: string[][] = [[]];
	let word: string | null = null;
	let quote = '';
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quote === "'" ? c === "'" : quote && c === quote) quote = '';
		else if (quote === "'") word = (word ?? '') + c;
		else if (c === '\\') word = (word ?? '') + (text[++i] ?? '');
		else if (!quote && (c === '"' || c === "'")) (quote = c), (word ??= '');
		else if (c === '`' || (c === '$' && /[A-Za-z_({]/.test(text[i + 1] ?? ''))) word = (word ?? '') + '\u0001' + c;
		else if (quote || !/[\s;&|(){}]/.test(c)) {
			if (!quote && c === '#' && word === null) while (i + 1 < text.length && text[i + 1] !== '\n') i++;
			else word = (word ?? '') + c;
		} else {
			if (word !== null) commands.at(-1)?.push(word);
			word = null;
			// "2>&1" and "&>" are redirections, not the end of a command.
			if (/[\n;|(){}]/.test(c) || (c === '&' && text[i - 1] !== '>' && text[i + 1] !== '>')) commands.push([]);
		}
	}
	if (word !== null) commands.at(-1)?.push(word);
	const written: string[] = [];
	const plain = commands.map((words) =>
		words.filter((w, i) => {
			const [, sign, target] = /^(?:\d*|&)(>>?|<)(?!&)(.*)$/s.exec(words[i - 1]?.match(/^(?:\d*|&)(>>?|<)$/) ? `${words[i - 1]}${w}` : w) ?? [];
			if (sign?.startsWith('>') && target) written.push(target);
			return !sign && !/^\d*>&/.test(w);
		})
	);
	return { commands: plain.filter((w) => w.length), bodies, written };
}
