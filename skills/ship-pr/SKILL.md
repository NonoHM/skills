---
name: ship-pr
description: "Takes a finished change to a pull request that is ready to merge: defects of the diff fixed, security tried as an attacker, claims proven, checks reported as they ran. Use when the work on a branch is done and before opening, updating or merging a pull request, or when asked to get a change ready to merge."
---

# Ship a pull request

Ready to merge means two things: no known defect of this change is left, and the text says only what was checked. A defect described in the text but left in the code is not ready: fix it, then write.

Copy this list and tick it as you go.

```
[ ] 1 read the diff    [ ] 4 attack the claim
[ ] 2 fix it           [ ] 5 run the checks
[ ] 3 attack it        [ ] 6 write the text
```

## 1. Read the whole diff

Compare with the base branch, not with the last commit. Then read around it: who calls the changed code, what else writes the same data, which helper already does the same thing, and where else the same rule is written.

## 2. Fix what the change brings

| Found in the diff | Do |
| :- | :- |
| It repeats a helper or a rule the project has | Use the existing one |
| The same rule stays wrong in another place | Fix it there too |
| An abstraction with one use, an option nothing reads | Delete it |
| Debug output, dead code, an unrelated edit | Delete it |
| An error caught and hidden | Let it surface, with its cause |
| New behaviour without a test, or a test that cannot fail | Write one, and see it fail without the change |

When two rules pull apart: correct and secure, then simple, then maintainable, then complete.

A defect that was there before, and that this change neither touches nor relies on, goes in the text and not in the diff. So does a choice that belongs to the owner: a product rule, a cost, anything that cannot be undone.

## 3. Attack it when it is sensitive

Sensitive: sign-in, permissions, personal data, money, secrets, files, network, database queries, shell commands, text given to a model, a migration, a guard or a CI rule.

For each new entry point, ask what someone hostile can send: the id of another user, a path that leaves the folder, a name that already exists, a query fragment, a second call at the same time, a huge input. For each attack that applies:

1. write the test where the attack is refused, and see it fail;
2. fix the code, with a list of accepted values rather than a list of refused ones;
3. see the test pass.

Open [security.md](security.md) for the reference that matches what the change touches.

## 4. Attack the claim

Write in one sentence what the change says it guarantees ("every", "only", "never", "fixed"). Try to prove it false: another writer, a database trigger, a stop halfway, a second run, an empty or huge input.

For a sensitive change, or one too large to hold in one read, also give the diff and the claim to a fresh agent, without your reasoning, and ask it to disprove the claim. Wait for its answer before you go on. If the tool has no agents, use a new session. Check each finding yourself before acting on it.

Fix what falls. If the claim still does not hold, narrow the claim, in the title and in the code comments too.

## 5. Run the checks

Run the project's own checks (README, package scripts, CI file) after the last edit. An edit after a green run means running again. A check that was refused or could not start was not run.

## 6. Write the text

- **What changes**: the result for the user, then the main choices.
- **Checked**: each command that ran, and its result.
- **Not checked**: each check that did not run, and why. Never leave this out.
- **Limits**: what the change does not cover, and the defects seen and left.

Commit the fixes. Merge only if the owner allows it, when every required check is green on the exact commit you reviewed, and never by going around a protection.
