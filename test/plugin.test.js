// The Claude Code plugin in plugin/ restates the CLI's rules instead of
// running the CLI, because Anthropic's plugin directory accepts only Markdown,
// text, JSON, YAML and images from an unverified publisher. These tests keep
// it inside that limit and catch the obvious drift from the CLI.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from '../src/lib/template.js';
import { classifyChange } from '../src/lib/issues.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pluginDir = path.join(repo, 'plugin');
const read = (...parts) => fs.readFileSync(path.join(pluginDir, ...parts), 'utf8');

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : [full];
});

describe('plugin: what the directory accepts', () => {
  const files = walk(pluginDir).map((f) => path.relative(pluginDir, f).split(path.sep).join('/'));

  test('only Markdown, JSON, YAML, text, PNG and the LICENSE', () => {
    const allowed = /\.(md|json|ya?ml|txt|png)$/i;
    const refused = files.filter((f) => !allowed.test(f) && f !== 'LICENSE');
    assert.deepEqual(refused, []);
  });

  test('no package launcher anywhere', () => {
    for (const f of files.filter((name) => !name.endsWith('.png'))) {
      assert.doesNotMatch(read(f), /\b(npx|bunx|pnpm dlx|yarn dlx|uvx|pipx run)\b/, f);
    }
  });

  test('the manifest has a name, a version and the icon beside it', () => {
    const manifest = JSON.parse(read('.claude-plugin', 'plugin.json'));
    assert.equal(manifest.name, 'vibetidy');
    assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
    assert.ok(files.includes('.claude-plugin/icon.png'));
    assert.ok(files.includes('README.md') && files.includes('LICENSE'));
  });

  test('the listing links point at this repository, and the privacy policy exists', () => {
    const manifest = JSON.parse(read('.claude-plugin', 'plugin.json'));
    const base = 'https://github.com/brbousnguar/vibetidy';
    assert.equal(manifest.supportUrl, `${base}/issues`);
    assert.equal(manifest.privacyPolicyUrl, `${base}/blob/main/plugin/PRIVACY.md`);
    assert.ok(manifest.documentationUrl.startsWith(`${base}/tree/main/plugin`));
    assert.ok(files.includes('PRIVACY.md'));
  });

  test('the repository marketplace points at the plugin folder', () => {
    const marketplace = JSON.parse(fs.readFileSync(path.join(repo, '.claude-plugin', 'marketplace.json'), 'utf8'));
    assert.equal(marketplace.plugins[0].source, './plugin');
  });
});

// The directory's policy check matches words, not meaning, and refused 1.0.1
// for install steps, command lines and hook wording (#14). It names files,
// never lines, so this test keeps every file of plugin/ clear of the words it
// lists: install and download steps, shell blocks and commands, package
// manager names, variables, settings and credentials file names, hook names,
// agent file names, command options and character codes.
describe('plugin: the directory policy word check', () => {
  const files = walk(pluginDir)
    .map((f) => path.relative(pluginDir, f).split(path.sep).join('/'))
    .filter((f) => !f.endsWith('.png'));
  const refused = [
    ['an install step', /\binstall/i],
    ['a download', /\bdownload/i],
    ['a hook', /\bhooks?\b/i],
    ['a package manager', /\b(npm|npx|pnpm|yarn|bunx?|pipx?|uvx?|poetry|cargo|composer|brew|apt-get)\b/i],
    ['a variable', /\$[A-Za-z_{(]/],
    ['a shell block', /```(bash|sh|shell|zsh|console|powershell)\b/i],
    ['a git or gh command', /`(git|gh)\s/],
    ['a fetch command', /\b(curl|wget)\b/i],
    ['an environment file', /(^|[^\w])\.env\b/],
    ['a settings file', /\.mcp\.json|\bsettings(\.local)?\.json/i],
    ['an agent file', /\b(CLAUDE|AGENTS)\.md\b/],
    ['a hook name', /\b(SessionStart|SessionEnd|PreToolUse|PostToolUse|UserPromptSubmit|SubagentStop|PreCompact)\b/],
    ['a command option', /(^|[\s`[(])--[a-z]/],
    ['a character code', /&#x?[0-9a-f]+;/i],
  ];

  for (const [what, pattern] of refused) {
    test(`no ${what}`, () => {
      for (const f of files) {
        const hit = read(f).match(pattern);
        assert.ok(!hit, `${f}: ${what} ("${hit?.[0]}")`);
      }
    });
  }
});

describe('plugin: the skills keep the CLI rules', () => {
  test('readme lists every section of the template', () => {
    const skill = read('skills', 'readme', 'SKILL.md');
    const headings = SECTIONS
      .filter((s) => !s.startsWith('Header') && !s.startsWith('Reference'))
      .map((s) => `## ${s}`);
    for (const heading of headings) assert.ok(skill.includes(`\`${heading}\``), heading);
  });

  test('issue-check uses the same feature threshold', () => {
    const skill = read('skills', 'issue-check', 'SKILL.md');
    const lines = (n) => [{ added: n, removed: 0, file: 'src/a.js' }];
    const modified = [{ status: 'M', file: 'src/a.js' }];
    assert.equal(classifyChange(modified, lines(40)).looksLikeFeature, true);
    assert.equal(classifyChange(modified, lines(39)).looksLikeFeature, false);
    assert.match(skill, /40 or more\s+inserted lines/);
  });
});
