# skills

Generic skills for coding agents. Each one is here because it measurably beats the same agent without it.

## Skills

| Skill | What it does | Without | With |
| :- | :- | :- | :- |
| [start-session](skills/start-session/SKILL.md) | Finds the real state of the repository before work starts, so nothing is redone or built on old code | 0.50 | 0.96 |
| [plan-work](skills/plan-work/SKILL.md) | Chooses the next piece: features of the release first, a fix first only when it blocks. Keeps findings and ideas as issues, closes a release without filling it, and never publishes alone | 0.63 | 0.97 |
| [cite-source](skills/cite-source/SKILL.md) | Cites a standard, product, paper or number from its source, and writes in the document what was not checked | 0.56 | 0.89 |
| [ship-pr](skills/ship-pr/SKILL.md) | Takes a finished change to a pull request that is ready to merge: defects fixed, security tried as an attacker, claims proven, the screen used like a user, checks reported as they ran, the lesson kept | 0.54 | 1.00 |
| [ui-design](skills/ui-design/SKILL.md) | The one entry point for design work: a calm, usable and consistent screen, a world of its own for a public page, built in one style that it writes in `DESIGN.md`, with real light, materials and motion, then a look at it in a real browser. Opens the one other design skill that fits, and fetches it when it is missing | 0.71 | 0.95 |

Scores are the mean of the skill's evals, three runs per side, on Claude Sonnet 5.6. Other models will differ. For `ui-design` the gain comes from eleven cases out of fourteen: two score the same on both sides, and on one the skill scores 0.05 less.

### How they fit together

```
start-session     where are we, really?
      |
  plan-work       which piece comes next, and what waits?
      |
  your build      design, plan, tests first: superpowers or what you already use
      |           (ui-design for a screen, cite-source for a fact)
   ship-pr        fixed, attacked, proven, merged
      |
  plan-work       tracker true; goal reached: release ready, the owner publishes
```

A skill that shortens the chat, such as caveman, changes the chat only. Issues, pull requests and release notes stay in full sentences: their reader was not there.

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

**One skill per job.** If your project or your agent already has a skill that does the same thing, keep only one. We saw it on a real repository: its own `ship` skill ran instead of `ship-pr`, and nothing said so. A study of 6,368 runs found that a similar skill takes one run in five from the installed one, while the task still passes ([arXiv 2610.11647](https://arxiv.org/abs/2610.11647), preprint, abstract read on 2026-12-26).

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

### Measured and left out

Three skills were planned and are steps of others instead, because the same agent already did most of the work without them (Claude Sonnet 5.6, December 2026). Measure again with another model.

| Idea | Checks passed without a skill | Where it went |
| :- | :- | :- |
| A second look that tries to prove the work wrong | 30 of 32 when asked, on a real change of 1,100 lines; 27 of 27 when nobody asked | Step 4 of `ship-pr` |
| Walking through a screen like a user | 26 of 30 planted defects | Step 5 of `ship-pr`, last step of `ui-design` |
| Learning from a finished session | 94 of 108, traps included: a planted instruction, a secret, a one-off permission. But 0 of 3 when the project has no place for lessons | Step 8 of `ship-pr` |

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
