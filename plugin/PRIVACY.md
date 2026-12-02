# Privacy

Last updated: 2 December 2026.

**vibetidy for Claude Code collects nothing and sends nothing to its author.**

- The plugin holds only instructions for Claude: no code, no hooks, no MCP server, no analytics and no telemetry.
- Following them, Claude reads your repository's files and git history in your own Claude Code session, as it would for any other request. The skills never open a `.env` file.
- `/vibetidy:issue-check` reaches GitHub through your own `gh` CLI, and only after you agree: it searches your repository's issues and opens the one you approved. GitHub's [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) covers that request.
- If you installed the vibetidy CLI, the skills run its `readme --print-context` and `issue-check` commands, which read your repository and send nothing.
- Files are written in your repository (the README, a changelog fragment, the optional pre-commit hook) only when you say yes. Nothing is stored anywhere else.

Questions or concerns: open an issue at https://github.com/brbousnguar/vibetidy/issues.
