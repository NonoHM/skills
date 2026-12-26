# skills

Generic skills for coding agents. Each one is here because it measurably beats the same agent without it.

## Skills

None yet. The foundation comes first.

## Install

Choose one way. Installing both gives you every skill twice.

**Skills only**, for Claude Code, Codex, Cursor and [other agents](https://github.com/vercel-labs/skills):

```bash
npx skills add NonoHM/skills
```

**Skills and hooks**, as a Claude Code plugin (Claude Code 2.1.295 or later, with `bash`, `jq` and `node`):

```bash
claude plugin marketplace add NonoHM/skills
claude plugin install method@nonohm-skills
```

## Hooks

The plugin checks each shell command before it runs. If a check cannot run, the command is blocked.

| Hook | Blocks |
| :- | :- |
| `block-push-main` | a push to the default branch, and any forced push |
| `block-hook-bypass` | `--no-verify` and other ways around git hooks, and admin merges |
| `leak-guard` | a push or a GitHub write that contains a private link, home path, email, IBAN, outside image or private name |

List your private names in `.private-terms`, one per line, and add that file to `.gitignore`. List exact strings you accept to publish in `.leak-allow`.

These hooks catch mistakes, not attackers: they read known command shapes. Keep a branch rule on the server and a secret scan in CI.

## How a skill gets in

1. Write at least three evals in `evals/<skill>/<case>/`, before the skill.
2. Run them without the skill and watch them fail.
3. Write the smallest skill that fixes what failed.
4. Run `node scripts/eval.mjs <skill>`. It compares both and prints `MERGE` or `DO NOT MERGE`.

The bar: a mean gain of at least 0.10, a mean score of at least 0.70, and no case clearly worse. Scores come from three runs per side, so a small difference is noise.

A lesson from another project follows the same path: a real mistake becomes a failing eval in one pull request, then the fix comes in the next one. A skill and its evals never change together.

## Develop

```bash
git config core.hooksPath .githooks
node --test 'tests/*.test.mjs'
scripts/install-test.sh
```

Commits need [gitleaks](https://github.com/gitleaks/gitleaks). Evals need the `claude` CLI and use your plan; on Linux they also need `bubblewrap` and `socat`.

## License

[Apache-2.0](LICENSE)
