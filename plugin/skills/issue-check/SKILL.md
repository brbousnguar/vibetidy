---
name: issue-check
description: Before a commit or a pull request, check whether the change is feature-sized (a new source file, or 40 or more inserted lines of code that is not a test or a doc) and whether an issue number is linked in the branch name or the commit messages. If none is, offer to open a GitHub issue with the GitHub CLI and add a changelog/unreleased fragment. Use when the user is about to commit, push or open a pull request on a sizable change, asks "does this need an issue?", or wants a record of why things were built or a changelog kept.
argument-hint: "[base branch] [line threshold]"
---

# Is there an issue behind this change?

A repository looks maintained when each feature has an issue that says why it
was built, and a changelog line that says what shipped. This skill checks the
change in front of you and fills those gaps with the user's agreement.

## 1. Classify the change

Work on the repository root (the current directory by default), and read
everything below from git. Point git at that path rather than changing
directory first.

1. **The change.** The staged files: the status of each one (added, modified,
   deleted) and its inserted and removed line counts, from git's staged diff.
   With nothing staged, compare the branch with its base from the point where
   they split. The base is `main`, else `master`, or a branch the user named
   in the arguments.
2. **What doesn't count.** Lockfiles (any file whose name ends in `.lock`,
   `.lockb`, `-lock.json` or `-lock.yaml`); anything under `dist/`, `build/`,
   `out/`, `coverage/`, `node_modules/`, `.next/`, `.nuxt/`, `.svelte-kit/`,
   `__pycache__/`, `vendor/`, `generated/` or `__generated__/`; minified files,
   source maps, snapshots and `.gitignore`; docs (`.md`, `.mdx`, `.txt`, `.rst`,
   `.adoc`); tests (`test/`, `tests/`, `__tests__/`, `spec/`, `e2e/`,
   `cypress/`, `*.test.*`, `*.spec.*`, `test_*.py`, `*_test.go`, `*_test.py`,
   `*_test.rb`).
3. **Feature-sized.** What remains holds a new source file (status added, with
   a code extension such as `.js`, `.ts`, `.tsx`, `.py`, `.go`, `.rs`, `.java`,
   `.kt`, `.swift`, `.rb`, `.php`, `.cs`, `.sql` or `.sh`), or 40 or more
   inserted lines. A line threshold the user gave in the arguments replaces 40.
4. **A linked issue.** First the current branch name: `#42`, `issue-42`,
   `gh-42`, `fix-42`, `feat/42-…` or `42-…`. Then the full messages of the
   commits on the branch since its base: `#42`, `GH-42`, `Closes 42`,
   `Fixes 42` or `Resolves 42`. A version number such as `oauth2` is not an
   issue.

Then act on the verdict:

| Verdict | What you do |
|---|---|
| Small, or docs and tests only | Say no issue is needed, and stop. |
| Linked to issue #N | Say so. If the repository keeps `changelog/unreleased/`, check that this branch has a fragment (step 4). |
| Feature-sized, no linked issue | Give the reasons (the new files, the line count), then go to step 2. |

## 2. Look for an issue that already exists

With the GitHub CLI, search the repository's issues, open and closed, for a few
words from the change. Ten results are enough.

If one fits, offer to link it (step 3) instead of creating a new one. If the
GitHub CLI is missing or not signed in, or the repository has no GitHub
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

Create it only after the user says yes, with the GitHub CLI: the title you
showed, the body from a file, and the `feature` label. Leave out the label if
the repository has no `feature` label, and don't create labels without asking.
Then link the change, in whichever way the user prefers:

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
