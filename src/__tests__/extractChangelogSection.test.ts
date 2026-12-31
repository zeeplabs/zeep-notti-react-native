import { afterEach, describe, expect, it } from '@jest/globals';
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const script = path.resolve(
  __dirname,
  '../../scripts/extract-changelog-section.js'
);

const tmpDirs: string[] = [];

// Runs the release-notes extractor against a throwaway CHANGELOG.md; the script
// reads `CHANGELOG.md` from its working directory.
function extract(changelog: string, version: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notti-changelog-'));
  tmpDirs.push(dir);
  fs.writeFileSync(path.join(dir, 'CHANGELOG.md'), changelog);
  const result = spawnSync(process.execPath, [script, version], {
    cwd: dir,
    encoding: 'utf8',
  });
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

const generated = (version: string, previous: string) =>
  `# [${version}](https://example.test/compare/v${previous}...v${version}) (2026-01-01)

### Features

* **core:** a generated feature line (abc1234)

`;

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('extract-changelog-section', () => {
  it('appends the renamed "Upgrade notes for X (released)" section (the release procedure)', () => {
    const { status, stdout } = extract(
      `# Changelog

${generated('0.9.0', '0.8.0')}${generated('0.8.0', '0.7.0')}
## Upgrade notes for 0.9.0 (released)

### Breaking

* rename your manifest entries

## Upgrade notes for 0.8.0 (released)

* old 0.8.0 note
`,
      '0.9.0'
    );
    expect(status).toBe(0);
    expect(stdout).toContain('a generated feature line');
    expect(stdout).toContain('### Upgrade notes for 0.9.0');
    expect(stdout).toContain('rename your manifest entries');
    expect(stdout).not.toContain('old 0.8.0 note');
  });

  it('still carries a manual [Unreleased] section when it was not renamed', () => {
    const { status, stdout } = extract(
      `# Changelog

${generated('0.9.0', '0.8.0')}
## [Unreleased]

* a note written ahead of the release

## Upgrade notes for 0.8.0 (released)

* old 0.8.0 note
`,
      '0.9.0'
    );
    expect(status).toBe(0);
    expect(stdout).toContain('Notes carried from CHANGELOG.md');
    expect(stdout).toContain('a note written ahead of the release');
    expect(stdout).not.toContain('old 0.8.0 note');
  });

  it('prefers the renamed notes over a leftover [Unreleased] section', () => {
    const { stdout } = extract(
      `# Changelog

${generated('0.9.0', '0.8.0')}
## [Unreleased]

* stale unreleased note

## Upgrade notes for 0.9.0 (released)

* the real 0.9.0 note
`,
      '0.9.0'
    );
    expect(stdout).toContain('the real 0.9.0 note');
    expect(stdout).not.toContain('stale unreleased note');
  });

  it('emits only the generated section when there are no manual notes', () => {
    const { status, stdout } = extract(
      `# Changelog

${generated('0.9.0', '0.8.0')}
## Upgrade notes for 0.8.0 (released)

* old 0.8.0 note
`,
      '0.9.0'
    );
    expect(status).toBe(0);
    expect(stdout).toContain('a generated feature line');
    expect(stdout).not.toContain('old 0.8.0 note');
    expect(stdout).not.toContain('Upgrade notes for');
  });

  it('does not treat 0.9.0 notes as the notes of 0.9.01 or 0.90.0', () => {
    const { stdout } = extract(
      `# Changelog

${generated('0.90.0', '0.9.0')}
## Upgrade notes for 0.9.0 (released)

* a note for a different version
`,
      '0.90.0'
    );
    expect(stdout).not.toContain('a note for a different version');
  });

  it('fails when the version is not in the changelog', () => {
    const { status, stderr } = extract(
      `# Changelog

${generated('0.8.0', '0.7.0')}`,
      '0.9.0'
    );
    expect(status).toBe(1);
    expect(stderr).toContain('Version 0.9.0 not found');
  });
});
