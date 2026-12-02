---
name: readme
description: Write or refresh a repository's README.md from verified facts only (the manifest, scripts, dependencies, .env.example variable names, entry points, folder tree and the existing README), in a fixed section order, then show the changes and write the file only after the user agrees. Use when the user asks to write, generate, fix, update or clean up a README, says the README is missing, stale or still a scaffold template ("Getting Started with Create React App"), or wants a vibe-coded repo to look maintained.
argument-hint: "[path] [what the project is for]"
---

# A README from verified facts

You write the README yourself. The vibetidy scanner gathers the facts first, so
every sentence you write can be checked against the repository. A short README
that is true beats a long one that sounds right.

## 1. Get the rules and the facts

Run the scanner that ships with this plugin. It needs Node.js 20.10 or newer.
It needs no API key, sends nothing anywhere and writes nothing:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/vibetidy.js" readme --print-context <path>
```

`<path>` is the repository root, the current directory by default. Pass it as
an argument rather than changing directory first. If that file
does not exist (the skill was copied out of the plugin), run
`npx -y vibetidy readme --print-context <path>` instead. If there is no Node,
collect the facts by hand: see the last section.

The output has two parts:

- **`--- system prompt ---`**: the rules. Follow them as written: the section
  order, the environment-variable table, the badge rule, how to keep an
  existing README, and the ban on marketing words.
- **`--- user prompt ---`**, which starts with `## Repository facts (verified …)`:
  the only material you may state as fact. It ends with the existing README, if
  there is one. A README flagged as the untouched scaffolding default is
  replaced outright; any other README keeps every part that is still true.

## 2. Fill the gaps the code cannot fill

- The code rarely says what a project is *for*. If the user gave a purpose in
  the arguments (`$ARGUMENTS`) or earlier in the conversation, treat it as a
  verified fact. If not, and the facts don't make it clear, ask one short
  question before you write.
- You may open a source file to confirm a command, a flag, a route or an option
  before you document it. A claim you checked in the code counts as a fact.
- Never write something because it is usual for this kind of project: no
  invented install step, script name, variable, badge, URL or version.

## 3. Write the draft, show it, then write the file

1. Draft the full README following the rules from step 1.
2. Before you touch `README.md`, show the user what changes:
   - for a new README, the draft itself;
   - for an existing one, a short list of the sections added, rewritten and
     removed, plus every claim you dropped because nothing in the repository
     supports it. They can tell you which claims are still true, and you add
     those back.
3. Write `README.md` only after the user says yes. If they ask for changes,
   redraft and show the changes again.
4. Don't commit. The user commits it along with the rest of their work.

## Without Node

Collect the same facts by reading the repository, and keep to the same rules
(section order: header, What it does, Requirements, Setup, Run, a reference
section, Tech stack, Repository layout, Notes, skipping any section with
nothing real to say):

- the manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, …):
  name, description, runtime version, scripts, executables, dependencies;
- the package manager, from the lockfile;
- the environment variable names from `.env.example` (or `.env.sample`,
  `.env.template`, `.env.dist`). Never open `.env` itself: it holds real
  secrets;
- Docker files, the entry points and the top three levels of the folder tree;
- the existing README.
