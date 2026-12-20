# Privacy

Last updated: 20 December 2026.

**vibetidy for Claude Code collects nothing and sends nothing to its author.**

- The plugin holds only instructions for Claude: nothing that runs by itself, no analytics and no telemetry.
- Following them, Claude reads your repository's files and git history in your own Claude Code session, as it would for any other request. The skills never open the environment file that holds your secrets.
- `/vibetidy:issue-check` reaches GitHub through your own GitHub CLI, and only after you agree: it searches your repository's issues and opens the one you approved. GitHub's [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) covers that request.
- Files are written in your repository (the README, a changelog fragment) only when you say yes. Nothing is stored anywhere else.

Questions or concerns: open an issue at https://github.com/brbousnguar/vibetidy/issues.
