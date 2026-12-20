# vibetidy for Claude Code

**Two skills that make an AI-generated repository look maintained.** One writes a README that states only what the repository proves. The other checks that a feature-sized change has an issue behind it, and keeps a changelog line for it.

You shipped something from a long Claude session. It works, but the README still says *Getting Started with Create React App*, nothing records why each part was built, and there is no changelog. These two skills fix those things, and ask before they change anything.

## What it does

- **`/vibetidy:readme [path] [what the project is for]`**: collects the repository's facts (the manifest, scripts, dependencies, the variable names of the example environment file, entry points, folder tree and the existing README), then writes a README in a fixed order: What it does, Requirements, Setup, Run, a reference section, Tech stack, Repository layout, Notes. It never invents a feature, flag, variable, dependency, version or badge, and leaves out any section it has nothing real for. Before writing, it lists what changes and every claim it dropped, and it writes the file only when you agree.
- **`/vibetidy:issue-check [base branch] [line threshold]`**: classifies the staged change, or the branch against its base. A new source file, or 40 or more inserted lines of code that is not a test, a doc or a lockfile, counts as a feature. If no issue number appears in the branch name or the commit messages, it looks for an existing issue, offers to open one with the GitHub CLI, and adds a `changelog/unreleased/<branch>.md` fragment.

Claude also uses them without the slash command: when you ask for a README, or when you are about to commit a feature.

## Requirements

- Git.
- The [GitHub CLI](https://cli.github.com), signed in: only to search and open issues.

## What it runs and sends

The plugin holds only instructions for Claude, nothing that runs by itself. Following them, Claude reads your repository's files and git history in your session, with read-only git commands. `/vibetidy:issue-check` reaches GitHub through your own GitHub CLI, and only after you agree, to search your repository's issues and open one. Files are written (the README, a changelog fragment) only when you say yes. The [privacy policy](PRIVACY.md) says the same.

The same rules also ship as the vibetidy command-line tool, in the [repository](https://github.com/brbousnguar/vibetidy). The plugin doesn't need it.

Questions and bug reports go to the [issue tracker](https://github.com/brbousnguar/vibetidy/issues).

## License

MIT, see [LICENSE](LICENSE).
