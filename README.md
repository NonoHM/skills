# skills

Generic skills for coding agents. Each one is here because it measurably beats the same agent without it.

## Skills

| Skill | What it does | Without | With |
| :- | :- | :- | :- |
| [start-session](skills/start-session/SKILL.md) | Finds the real state of the repository before work starts, so nothing is redone or built on old code | 0.50 | 0.96 |
| [cite-source](skills/cite-source/SKILL.md) | Cites a standard, product, paper or number from its source, and writes in the document what was not checked | 0.56 | 0.89 |
| [ship-pr](skills/ship-pr/SKILL.md) | Takes a finished change to a pull request that is ready to merge: defects fixed, security tried as an attacker, claims proven, checks reported as they ran | 0.47 | 1.00 |

Scores are the mean of the skill's evals, three runs per side, on Claude Sonnet 5.6. Other models will differ.

## Install

Choose one way. Installing both gives you every skill twice.

**Skills only**, for Claude Code, Codex, OpenCode, Cursor and [other agents](https://github.com/vercel-labs/skills):

```bash
npx skills add NonoHM/skills
```

**Skills and hooks**, as a Claude Code plugin (Claude Code 2.1.295 or later, with `git` and Node 22.18 or later: older versions cannot run the hooks, and then every shell command is blocked):

```bash
claude plugin marketplace add NonoHM/skills
claude plugin install method@nonohm-skills
```

Or as a Codex plugin. Codex runs a new hook only after you trust it in `/hooks`:

```bash
codex plugin marketplace add NonoHM/skills
codex plugin add method@nonohm-skills
```

## Hooks

The plugin checks each shell command before it runs. If a check cannot run, Claude Code blocks the command. Other agents can use the git hooks in `.githooks/`, which need no plugin.

| Hook | Blocks |
| :- | :- |
| `git-guard` | a push to the default branch, a forced push, a push that does not name its branch, `--no-verify` and other ways around git hooks, and admin merges |
| `leak-guard` | a push or a GitHub write that contains a private link, home path, email, IBAN, outside image or private name |

List your private names in `.private-terms`, one per line, and add that file to `.gitignore`. List exact strings you accept to publish in `.leak-allow`.

`leak-guard` reads branch names, messages, file names and added lines of the commits to push, not their author. It must run on finished commits, so commit and push in two commands.

These hooks catch mistakes, not attackers: they read known command shapes. Keep a branch rule on the server and a secret scan in CI.

## How a skill gets in

1. Write at least three evals in `evals/<skill>/<case>/`, before the skill.
2. Run `node scripts/eval.ts <skill> --red`: without the skill, they must fail.
3. Write the smallest skill that fixes what failed.
4. Run `node scripts/eval.ts <skill>`. It compares both and prints `MERGE` or `DO NOT MERGE`.

The bar: a mean gain of at least 0.10, a mean score of at least 0.70, and no case clearly worse. Scores come from three runs per side, so a small difference is noise.

A lesson from another project follows the same path: a real mistake becomes a failing eval in one pull request, then the fix comes in the next one. Once a skill exists, it never changes in the same pull request as its evals.

## Develop

```bash
git config core.hooksPath .githooks
npm ci --ignore-scripts && npm run types
node --test 'tests/*.test.ts'
scripts/install-test.sh
```

Commits need [gitleaks](https://github.com/gitleaks/gitleaks). Evals need the `claude` CLI and use your plan. They run real agents in throwaway folders, outside a sandbox, with a short list of allowed tools: read a case before you run it.

## License

[Apache-2.0](LICENSE)
