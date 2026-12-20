### Fixed
- The Claude Code plugin's text passes Anthropic's plugin directory word check: no command lines, install steps, hook step, package manager names or environment-file names, and a test keeps them out (#14)

### Changed
- The plugin's skills no longer call the vibetidy CLI or set up its pre-commit hook; they apply the rules themselves (plugin 1.1.0) (#14)
