---
name: issue-check
description: Before a commit or a pull request, check whether the change is feature-sized (a new source file, or 40 or more inserted lines of code that is not a test or a doc) and whether an issue number is linked in the branch name or the commit messages. If none is, offer to open a GitHub issue with gh and add a changelog/unreleased fragment. Use when the user is about to commit, push or open a pull request on a sizable change, asks "does this need an issue?", wants a record of why things were built or a changelog kept, or asks to install the vibetidy pre-commit hook.
argument-hint: "[--against <ref>] [--threshold <n>]"
---

# Is there an issue behind this change?

A repository looks maintained when each feature has an issue that says why it
was built, and a changelog line that says what shipped. This skill checks the
change in front of you and fills those gaps with the user's agreement.

## 1. Classify the change

Run the checker that ships with this plugin (Node.js 20.10 or newer):

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/vibetidy.js" issue-check <path> $ARGUMENTS
```

`<path>` is the repository root. Pass it as an argument rather than changing
directory first; leave it out when you are already there. If that file does not
exist (the skill was copied out of the plugin) or there is no Node, apply the
rules by hand: see the last section.

It checks the staged changes or, with nothing staged, the branch against its
base. Without a terminal it never prompts and never writes. It prints to
stderr and exits 0, unless `--strict` was passed. Read its verdict:

| It says | What you do |
|---|---|
| small or docs/test-only change, no issue needed | Tell the user and stop. |
| `Linked to issue #N` | Tell the user. If the repository keeps `changelog/unreleased/`, check that this branch has a fragment (step 4). |
| `This looks like a feature, but no issue is linked` | Show the reasons it gives, then go to step 2. |

## 2. Look for an issue that already exists

```bash
gh issue list --state all --search "<a few words from the change>" --limit 10
```

If one fits, offer to link it (step 3) instead of creating a new one. If `gh`
is missing, not signed in (`gh auth status`) or the repository has no GitHub
`origin`, say which, and stop at a plain warning.

## 3. Offer to open the issue

Draft it from the diff you can see and show it to the user:

```markdown
## Need
Why this is needed, in one or two sentences.

## Proposal
The shape of the change.

## Done when
- [ ] What makes it finished
```

Create it only after the user says yes:

```bash
gh issue create --title "<title>" --body-file <file> --label feature
```

Leave out `--label` if `gh label list` has no `feature` label, and don't create
labels without asking. Then link the change, in whichever way the user prefers:

- `Closes #N` in the pull request description, or `#N` in a commit message;
- or a branch named `feat/N-short-description`. Rename a branch that is already
  pushed only if the user asks.

Never invent an issue number, and never create an issue the user has not
agreed to.

## 4. Add a changelog fragment

Unless the user says no, or the repository already keeps its changelog another
way (then follow that), write one file per branch, so two pull requests never
collide on `CHANGELOG.md`:

`changelog/unreleased/<branch-slug>.md`, where the slug is the branch name in
lower case, every run of other characters turned into `-`, at most 48
characters:

```markdown
### Added
- Add loyalty banner to checkout (#42)
```

Use `### Fixed` for a bug fix and `### Changed` for a change in behaviour. If
the file already exists, add your line to it. Stage the fragment, and don't
commit unless the user asks.

## 5. Make it automatic, if asked

To run the check before every commit, the user can install vibetidy's
pre-commit hook. Run it only when they ask:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/vibetidy.js" issue-check <path> --install-hook
```

It warns and never blocks (add `--strict` to block), appends to an existing
hook instead of replacing it, and is skipped for one commit with
`SKIP_ISSUE_CHECK=1 git commit …`. The hook calls the `vibetidy` command, so
it only runs on a machine where the vibetidy CLI is installed (see the README);
elsewhere it does nothing. Say so when you install it.

## Without Node

- **Feature-sized** means a new source file (status `A` in
  `git diff --cached --name-status`), or 40 or more inserted lines in
  `git diff --cached --numstat`. Lockfiles, `dist/`, `build/`, `out/`,
  `coverage/`, `node_modules/`, generated folders, minified files, source maps,
  snapshots, docs and tests don't count.
- **A linked issue** is `#42`, `issue-42`, `gh-42`, `feat/42-…` or `42-…` in the
  branch name, or `#42`, `GH-42`, `Closes 42`, `Fixes 42` or `Resolves 42` in a
  commit message on the branch. A version number such as `oauth2` is not an
  issue.
