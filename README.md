<div align="center">
  <img src="https://raw.githubusercontent.com/brbousnguar/vibetidy/main/docs/logo.png" width="72" alt="vibetidy" />
  <h1>vibetidy</h1>
  <p>
    <strong>Two checks that make an AI-generated repo look maintained.</strong><br/>
    Generates a README from what your code actually contains, and warns when a
    feature-sized commit has no issue behind it.
  </p>

[![npm](https://img.shields.io/npm/v/vibetidy?color=E8A33D)](https://www.npmjs.com/package/vibetidy)
[![node](https://img.shields.io/badge/node-%3E%3D20.10-informational)](https://nodejs.org)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)

</div>

---

You shipped something from v0, Bolt, Lovable, or a long Claude session. It works. The README still says *Getting Started with Create React App*, there is no record of why anything was built, and the changelog does not exist. `vibetidy` fixes those two things and stops.

```bash
npx vibetidy readme                      # generate README.md, review the diff, confirm
npx vibetidy issue-check --install-hook  # nag on feature commits with no issue
```

## What it does

- **`readme`** — scans the repository (manifest, scripts, dependencies, `.env.example`, entry points, folder tree, existing README), sends only those verified facts to an LLM, and writes a README in a fixed structure: What it does / Requirements / Setup / Run / Reference / Tech stack / Repository layout / Notes. Shows a diff and waits for confirmation before touching the file.
- **`issue-check`** — classifies your staged changes. New source files or a substantial diff means "feature"; lockfiles, build output, docs and tests are excluded. If it is a feature and no issue number appears in the branch name or the commits, it says so. Offers to create the issue with `gh` and writes a `changelog/unreleased/` fragment.
- **Zero runtime dependencies.** `npx vibetidy` downloads one package, not three hundred.
- **Any OpenAI-compatible endpoint.** OpenAI, OpenRouter, Anthropic, Groq, DeepSeek, Together, or a local Ollama / LM Studio.
- **A Claude Code plugin.** The same two checks as skills, with Claude writing the README instead of an API call. See [Use it in Claude Code](#use-it-in-claude-code).

### The grounding rule

The scanner is the product; the model is a formatter. Everything the README is allowed to claim comes from the scan, and the prompt says so explicitly: never invent a feature, a flag, an environment variable, a dependency, or a version. When the facts are thin, you get a short accurate README instead of a long plausible one.

You can see exactly what would be sent, with no API key:

```bash
npx vibetidy readme --print-context
```

## Requirements

- Node.js 20.10 or newer.
- An API key for one LLM provider — only for `readme`, and only when actually generating. `--print-context` needs nothing.
- `git`, for `issue-check`.
- The [GitHub CLI](https://cli.github.com) (`gh`), optional — only for the offer-to-create-an-issue path. Everything else works without it.

## Setup

No install step: `npx vibetidy <command>` runs the latest version. To install it permanently:

```bash
npm install -g vibetidy
```

Point it at a provider with one environment variable:

```bash
export OPENAI_API_KEY=sk-...          # default provider
# or
export OPENROUTER_API_KEY=sk-or-...   # then: --provider openrouter
```

| Variable | Required | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | for `readme` on the default provider | OpenAI API key |
| `VIBETIDY_API_KEY` | no | Overrides whichever provider key would otherwise be used |
| `VIBETIDY_PROVIDER` | no | `openai` (default), `openrouter`, `anthropic`, `groq`, `deepseek`, `together`, `ollama`, `lmstudio` |
| `VIBETIDY_MODEL` | no | Model id, overriding the provider default |
| `VIBETIDY_BASE_URL` | no | Any other OpenAI-compatible endpoint |
| `SKIP_ISSUE_CHECK` | no | Set to `1` to bypass the pre-commit hook once |

Each provider also reads its own key variable (`ANTHROPIC_API_KEY`, `GROQ_API_KEY`, `DEEPSEEK_API_KEY`, `TOGETHER_API_KEY`). Local providers need no key at all:

```bash
npx vibetidy readme --provider ollama --model llama3.1
```

## Run

```bash
npx vibetidy readme                        # current directory
npx vibetidy readme ./packages/api         # somewhere else
npx vibetidy issue-check                   # check what is staged
npx vibetidy --help
```

## Use it in Claude Code

The two checks also come as a Claude Code plugin. Claude writes the README itself from the scanner's facts, so no API key is needed, and it asks before it writes a file or opens an issue. In Claude Code:

```text
/plugin marketplace add brbousnguar/vibetidy
/plugin install vibetidy@vibetidy
```

| Skill | What it does |
|---|---|
| `/vibetidy:readme [path] [purpose]` | Runs the scanner, writes the README by the same rules, lists what changes and what it dropped, and writes the file once you agree |
| `/vibetidy:issue-check` | Classifies the change, looks for a linked issue, offers to open one with `gh`, and adds a changelog fragment |

You don't have to type the command: Claude also uses a skill when you ask for a README, or when you are about to commit a feature. The skills run the scanner from the plugin's own copy of this repository, so they need Node.js 20.10 or newer. Without Node, they tell Claude which facts to collect by hand.

**What the plugin runs and sends.** The skills run only the CLI bundled in the plugin, on your machine: `readme --print-context` and `issue-check`, which read the repository's files and git history, write nothing and send nothing. Claude does the writing in your session, so the CLI's own model call is never used. `/vibetidy:issue-check` reaches GitHub through your own `gh` CLI, and only after you agree, to search your repository's issues and open one. Files are written (the README, a changelog fragment, the optional pre-commit hook) only when you say yes.

## Commands

### `vibetidy readme [path]`

Scans a repository and writes a README grounded in what it finds. Nothing is written until you confirm.

```bash
npx vibetidy readme --print-context     # inspect the facts and prompt, no key needed
npx vibetidy readme --dry-run           # generate and diff, never write
npx vibetidy readme --yes               # write without the prompt (for CI)
```

| Option | Purpose |
|---|---|
| `--print-context` | Print the scanned facts and the full prompt, then exit |
| `--dry-run` | Generate and show the diff, but never write |
| `--yes`, `-y` | Skip the confirmation and write |
| `--output <file>` | Write somewhere other than `README.md` |
| `--hint <text>` | Extra context treated as verified fact — useful when the code alone does not say what the project is *for* |
| `--provider <name>` | Provider preset (see the table above) |
| `--model <id>` | Override the provider's default model |
| `--base-url <url>` | Any other OpenAI-compatible endpoint |

When a README already exists, accurate prose is preserved and stale claims are rewritten. A README that is still the untouched scaffolding default is detected and replaced outright.

Without a TTY (CI, a pipe) the confirmation cannot be answered, so nothing is written and the command exits 1 — pass `--yes` for non-interactive runs.

### `vibetidy issue-check [path]`

Checks the staged changes — or, with nothing staged, the branch against its base — and looks for an issue number.

```bash
npx vibetidy issue-check                     # warn (exit 0)
npx vibetidy issue-check --strict            # block (exit 1)
npx vibetidy issue-check --against main      # check a whole branch, e.g. in CI
npx vibetidy issue-check --install-hook      # install the pre-commit hook
```

| Option | Purpose |
|---|---|
| `--strict` | Exit 1 instead of warning |
| `--threshold <n>` | Inserted lines that make a change feature-sized (default 40) |
| `--against <ref>` | Compare against a ref instead of the staged changes |
| `--create` | Create the issue via `gh` without asking first |
| `--skip-changelog` | Do not write a changelog fragment when creating an issue |
| `--install-hook` | Install the pre-commit hook |
| `--uninstall-hook` | Remove the hook block |
| `--hook` | Hook mode: quieter, never prompts |

**What counts as a feature.** A new source file, or more than `--threshold` inserted lines. Lockfiles, `dist/`, `build/`, `node_modules/`, generated directories, minified files, docs and tests are all excluded from the count — a 4000-line lockfile churn is not a feature.

**Where it looks for the issue.** The branch name (`feat/42-add-oauth`, `42-add-oauth`, `issue-42`, `gh-42`) first, then the commit messages on the branch (`#42`, `Closes #42`, `GH-42`). A version number in a branch name (`feat/add-oauth2-login`) is not mistaken for an issue.

**It warns; it does not block.** A hook that blocks on day one gets `--no-verify`'d on day two. Add `--strict` to the installed hook when the habit has stuck.

### The pre-commit hook

```bash
npx vibetidy issue-check --install-hook
```

Writes `.git/hooks/pre-commit`, honouring `core.hooksPath`. If a hook already exists, vibetidy asks before appending its block and never overwrites what is there. The block is delimited by markers, so `--uninstall-hook` removes exactly it and leaves the rest.

If `vibetidy` is not installed when the hook runs, the block does nothing. A missing tool is never the reason a commit fails.

Bypass one commit with `SKIP_ISSUE_CHECK=1 git commit ...`, or all hooks with `git commit --no-verify`.

### Creating the issue

When `gh` is installed and authenticated, `issue-check` offers to file the issue for you. It searches open and closed issues first so you do not file a duplicate, creates the `feature` / `bug` / `chore` labels if missing, and writes the body in a fixed shape:

```markdown
## Need
Why this is needed.

## Proposal
The shape of the solution.

## Done when
- [ ] Acceptance criteria
```

It then writes `changelog/unreleased/<branch-slug>.md` and stages it:

```markdown
### Added
- Add loyalty banner to checkout (#42)
```

One fragment file per branch, never a direct edit to `CHANGELOG.md`. Two pull requests appending a line to the same file on the same day collide on merge; two files named after different branches cannot. Fold the fragments into `CHANGELOG.md` whenever you cut a release.

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js >= 20.10, ES modules |
| CLI parsing | `node:util` `parseArgs` |
| HTTP | global `fetch` |
| Tests | `node:test` |
| Runtime dependencies | none |

## Repository layout

```text
.
├── .claude-plugin/
│   ├── plugin.json        # Claude Code plugin manifest
│   └── marketplace.json   # lets `/plugin marketplace add` install it from this repo
├── skills/
│   ├── readme/            # /vibetidy:readme
│   └── issue-check/       # /vibetidy:issue-check
├── bin/
│   └── vibetidy.js        # executable entry point
├── src/
│   ├── cli.js             # argument parsing and command dispatch
│   ├── index.js           # programmatic API
│   ├── commands/
│   │   ├── readme.js      # scan -> generate -> diff -> write
│   │   └── issue-check.js # classify -> find refs -> warn/create
│   └── lib/
│       ├── scan.js        # repository facts (the grounding layer)
│       ├── issues.js      # feature heuristic and issue-ref parsing
│       ├── template.js    # README structure and the prompt
│       ├── llm.js         # OpenAI-compatible client
│       ├── gh.js          # optional GitHub CLI integration
│       ├── hook.js        # pre-commit hook install/uninstall
│       ├── diff.js        # diff preview
│       └── git.js         # git wrappers
└── test/                  # node:test suite, no network
```

## Notes

- **Nothing is written without your say-so.** `readme` shows a diff and waits; `issue-check` only writes when it creates an issue for you, and then only a changelog fragment.
- **Read the generated README before committing it.** It is grounded in a real scan, but you know things about the project that the code does not say — `--hint` is there for exactly that.
- **`readme` sends repository metadata to your chosen provider**: manifest contents, dependency names, script names, environment *variable names* (never values — it reads `.env.example`, never `.env`), the folder tree, and the existing README. It never sends your source code. Use `--print-context` to see the payload, or `--provider ollama` to keep it on your machine.
- **The scanner and the classifier are importable** if you want to build something else on them:
  ```js
  import { scan, classifyChange, findIssueRefs } from 'vibetidy';
  ```
- The test suite never touches the network. The one function that would is injected and stubbed.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests are welcome.

## License

MIT — see [LICENSE](LICENSE).
