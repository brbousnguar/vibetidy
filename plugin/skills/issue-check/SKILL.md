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

Work on `<path>`, the repository root (the current directory by default). Use
`git -C <path> …` rather than changing directory first.

If the vibetidy CLI is installed (`vibetidy --version` answers), let it decide:
`vibetidy issue-check <path> $ARGUMENTS`. Without a terminal it never prompts
and never writes; it prints its verdict and exits 0. Otherwise, apply its rules
yourself:

1. **The change.** The staged files, from `git diff --cached --name-status` and
   `git diff --cached --numstat`. With nothing staged, the branch against its
   base (`main`, else `master`, or the ref after `--against` in the
   arguments): `git diff --name-status <base>...HEAD` and
   `git diff --numstat <base>...HEAD`.
2. **What doesn't count.** Lockfiles (`package-lock.json`, `pnpm-lock.yaml`,
   `yarn.lock`, `bun.lock`, `poetry.lock`, `uv.lock`, `Cargo.lock`,
   `composer.lock`, `Gemfile.lock`); anything under `dist/`, `build/`, `out/`,
   `coverage/`, `node_modules/`, `.next/`, `.nuxt/`, `.svelte-kit/`,
   `__pycache__/`, `vendor/`, `generated/` or `__generated__/`; minified files,
   source maps, snapshots and `.gitignore`; docs (`.md`, `.mdx`, `.txt`, `.rst`,
   `.adoc`); tests (`test/`, `tests/`, `__tests__/`, `spec/`, `e2e/`,
   `cypress/`, `*.test.*`, `*.spec.*`, `test_*.py`, `*_test.go`, `*_test.py`,
   `*_test.rb`).
3. **Feature-sized.** What remains holds a new source file (status `A`, with a
   code extension such as `.js`, `.ts`, `.tsx`, `.py`, `.go`, `.rs`, `.java`,
   `.kt`, `.swift`, `.rb`, `.php`, `.cs`, `.sql` or `.sh`), or 40 or more
   inserted lines. A number after `--threshold` in the arguments replaces 40.
4. **A linked issue.** First the branch name (`git branch --show-current`):
   `#42`, `issue-42`, `gh-42`, `fix-42`, `feat/42-…` or `42-…`. Then the commit
   messages on the branch (`git log --format=%B <base>..HEAD`): `#42`, `GH-42`,
   `Closes 42`, `Fixes 42` or `Resolves 42`. A version number such as `oauth2`
   is not an issue.

Then act on the verdict:

| Verdict | What you do |
|---|---|
| Small, or docs and tests only | Say no issue is needed, and stop. |
| Linked to issue #N | Say so. If the repository keeps `changelog/unreleased/`, check that this branch has a fragment (step 4). |
| Feature-sized, no linked issue | Give the reasons (the new files, the line count), then go to step 2. |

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

The vibetidy CLI can run this check before every commit, as a pre-commit hook.
Only when the user asks, and only if the CLI is installed:

```bash
vibetidy issue-check <path> --install-hook
```

It warns and never blocks (add `--strict` to block), appends to an existing
hook instead of replacing it, and is skipped for one commit with
`SKIP_ISSUE_CHECK=1 git commit …`. If the CLI isn't installed, say that the
hook needs it, and point to https://github.com/brbousnguar/vibetidy#setup.
