const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('checked-in standalone release matches the current template apart from build metadata', () => {
  const read = relative => fs.readFileSync(path.join(__dirname, '..', relative), 'utf8');
  const normalize = html => html.replace(/\r\n/g, '\n')
    .replace(/^      const (APP_CONFIG|BUILD_MANIFEST|assetBundle) = .*;$/gm, '      const $1 = BUILD_VALUE;');
  const release = read('random-picker.html');
  const config = JSON.parse(read('app.config.json'));
  const manifest = JSON.parse(release.match(/const BUILD_MANIFEST = (.*);/)[1]);
  assert.deepEqual(JSON.parse(release.match(/const APP_CONFIG = (.*);/)[1]), config);
  assert.equal(manifest.app.version, config.version);
  assert.equal(manifest.app.name, config.name);
  assert.deepEqual(manifest.dependencies, []);
  assert.deepEqual(JSON.parse(release.match(/const assetBundle = (.*);/)[1]).dependencies, {});
  const result = require('node:child_process').spawnSync('pwsh', ['-NoProfile','-NonInteractive','-Command', `
    $ErrorActionPreference = 'Stop'
    [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
    $template = [IO.File]::ReadAllText((Resolve-Path './src/index.template.html').Path)
    $expanded = & ./scripts/expand-app-info.ps1 -Template $template -Timestamp $env:BK_BUILD_STAMP -TrackedHtml
    [Console]::Write($expanded)
  `], {cwd:path.join(__dirname,'..'),encoding:'utf8',env:{...process.env,BK_BUILD_STAMP:manifest.generatedAtUtc}});
  assert.equal(result.status, 0, result.stderr);
  assert.equal(normalize(release), normalize(result.stdout));
});
