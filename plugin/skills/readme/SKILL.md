---
name: readme
description: Write or refresh a repository's README.md from verified facts only (the manifest, scripts, dependencies, .env.example variable names, entry points, folder tree and the existing README), in a fixed section order, then show the changes and write the file only after the user agrees. Use when the user asks to write, generate, fix, update or clean up a README, says the README is missing, stale or still a scaffold template ("Getting Started with Create React App"), or wants a vibe-coded repo to look maintained.
argument-hint: "[path] [what the project is for]"
---

# A README from verified facts

You write the README. Every sentence in it must be checkable against the
repository. A short README that is true beats a long one that sounds right.

## 1. Collect the facts

Work on `<path>`, the repository root (the current directory by default).

If the vibetidy CLI is installed (`vibetidy --version` answers), let its
scanner collect the facts: `vibetidy readme --print-context <path>`. It needs no
API key, sends nothing and writes nothing. The section that starts with
`## Repository facts` is your fact list, and the system prompt it prints
repeats the rules in step 3.

Otherwise, collect the same facts yourself:

- **The manifest** (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`,
  `Gemfile`, `composer.json`, `pom.xml`): name, description, version, runtime
  version, scripts, executables, dependencies and their versions.
- **The package manager**, from the lockfile.
- **The environment variable names**, with their comments and example values,
  from `.env.example` (or `.env.sample`, `.env.template`, `env.example`,
  `.env.dist`). Never open `.env` itself: it holds real secrets.
- **Docker**: `Dockerfile`, `docker-compose.yml` or `compose.yml`.
- **The entry points**: what the manifest names, and files such as
  `src/index.*`, `src/main.*`, `src/app.*`, `src/server.*`, `main.py`,
  `app.py`, `main.go`, `cmd/main.go`, `src/main.rs`, `app/page.tsx`.
- **The folder tree**, three levels deep, without `.git`, `node_modules`,
  build output, caches and virtual environments.
- **The license**, from the manifest or the `LICENSE` file.
- **The existing README.** If its opening lines are a scaffolding template
  ("Getting Started with Create React App", "This is a [Next.js] project
  bootstrapped…", "npm create vite"), treat it as if there were none.

You may open a source file to confirm a command, a flag, a route or an option
before you document it. A claim you checked in the code counts as a fact.

## 2. Fill the gaps the code cannot fill

The code rarely says what a project is *for*. If the user gave a purpose in the
arguments (`$ARGUMENTS`) or earlier in the conversation, treat it as a verified
fact. If not, and the facts don't make it clear, ask one short question before
you write.

## 3. Follow the rules

**The one rule.** Never invent a feature, a CLI flag, an environment variable,
a dependency, a version number, a badge, a URL or an install command. Never
write something because it is usual for this kind of project. If a section has
nothing real to say, leave it out. When the facts are thin, write a short
README.

**The section order.** Skip any section the repository has nothing real for.

1. **Header**: the title as an H1, then one bold line saying what the thing is,
   then at most one more sentence of concrete detail (what it talks to, what it
   outputs). No marketing adjectives: no "powerful", "seamless",
   "blazing fast", "robust", "cutting-edge".
2. `## What it does`: one or two framing sentences, then a bullet list of real
   behaviours (a command, a route, an exported function, a screen), not
   category labels.
3. `## Requirements`: runtime versions, external accounts or services, and the
   access the code needs. Only what the facts show.
4. `## Setup`: install commands with the detected package manager. If there are
   environment variables, show the copy-the-example-file step, then a table:

   | Variable | Required | Purpose |
   |---|---|---|

   Its rows match the variables found exactly, with none added or left out.
   Mark one "no" in Required only when the example file gives it a value or a
   default.
5. `## Run`: the real commands, from the scripts, the executables or the Docker
   setup. Never an invented script name.
6. **A reference section**: `## Commands`, `## API` or `## Features`, whichever
   fits, with one `###` subsection per real command, route or export, each with
   a one-sentence description and a minimal example. Add an options table only
   where the options are known.
7. `## Tech stack`: a two-column table of layer to technology, from the
   dependencies. Versions only where the facts give them.
8. `## Repository layout`: a fenced `text` tree with a comment on each line.
   Skip it for a repository of a handful of flat files.
9. `## Notes`: caveats, scope, known limits. Skip it if there is nothing real
   to say.

**Badges.** shields.io badges only for facts you have: the language or runtime
version, the license, the package manager. Never a build status, test
coverage, a download count or a published version you were not given.

**An existing README.** Keep every part of it that is still true and matches
the facts: rewrite the structure and the stale claims, not correct prose. A
claim you cannot check is stale: fix it to match the facts, or drop it.

## 4. Show the changes, then write the file

1. Draft the full README.
2. Before you touch `README.md`, show the user what changes:
   - for a new README, the draft itself;
   - for an existing one, a short list of the sections added, rewritten and
     removed, plus every claim you dropped because nothing in the repository
     supports it. They can tell you which claims are still true, and you add
     those back.
3. Write `README.md` only after the user says yes. If they ask for changes,
   redraft and show the changes again.
4. Don't commit. The user commits it with the rest of their work.
