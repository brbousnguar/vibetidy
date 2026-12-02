### Changed
- The Claude Code plugin moved to `plugin/` and holds only Markdown and JSON, as Anthropic's plugin directory requires from an unverified publisher. Its skills now carry the rules themselves, so they need no Node; they still use the CLI's scanner and classifier when it is installed. The plugin is versioned on its own, starting at 1.0.0 (#10)
