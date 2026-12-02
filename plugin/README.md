# vibetidy for Claude Code

**Two skills that make an AI-generated repository look maintained.** One writes a README that states only what the repository proves. The other checks that a feature-sized change has an issue behind it, and keeps a changelog line for it.

You shipped something from a long Claude session. It works, but the README still says *Getting Started with Create React App*, nothing records why each part was built, and there is no changelog. These two skills fix those things, and ask before they change anything.

## What it does

- **`/vibetidy:readme [path] [what the project is for]`**: collects the repository's facts (the manifest, scripts, dependencies, environment variable names from `.env.example`, entry points, folder tree and the existing README), then writes a README in a fixed order: What it does, Requirements, Setup, Run, a reference section, Tech stack, Repository layout, Notes. It never invents a feature, flag, variable, dependency, version or badge, and leaves out any section it has nothing real for. Before writing, it lists what changes and every claim it dropped, and it writes the file only when you agree.
- **`/vibetidy:issue-check`**: classifies the staged change, or the branch against its base. A new source file, or 40 or more inserted lines of code that is not a test, a doc or a lockfile, counts as a feature. If no issue number appears in the branch name or the commit messages, it looks for an existing issue, offers to open one with `gh`, and adds a `changelog/unreleased/<branch>.md` fragment.

Claude also uses them without the slash command: when you ask for a README, or when you are about to commit a feature.

## Requirements

- `git`.
- The [GitHub CLI](https://cli.github.com) (`gh`), signed in: only to search and open issues.
- Optional: the [vibetidy CLI](https://github.com/brbousnguar/vibetidy). When it is installed, the skills let its scanner collect the facts and decide what counts as a feature, and `issue-check` can install its pre-commit hook. Without it, Claude applies the same rules itself.

## Install

In Claude Code, add the author's marketplace on GitHub, then install the plugin:

```text
/plugin marketplace add brbousnguar/heybrahim-plugins
/plugin install vibetidy@heybrahim
```

## What it runs and sends

The plugin holds only instructions for Claude: no code, no hooks, no MCP server. Following them, Claude reads your repository's files and git history in your session, and runs read-only `git` commands. `/vibetidy:issue-check` reaches GitHub through your own `gh` CLI, and only after you agree, to search your repository's issues and open one. If the vibetidy CLI is installed, the skills run its `readme --print-context` and `issue-check` commands, which read the repository and send nothing. Files are written (the README, a changelog fragment, the optional hook) only when you say yes. The [privacy policy](PRIVACY.md) says the same.

Questions and bug reports go to the [issue tracker](https://github.com/brbousnguar/vibetidy/issues).

## License

MIT, see [LICENSE](LICENSE).
