'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('entry point uses local scripts and restrictive publication metadata', () => {
  const html = read('index.html');
  assert.match(html, /Content-Security-Policy/);
  for (const directive of ["script-src 'self'", "style-src 'self'", "connect-src 'none'", "base-uri 'none'", "form-action 'none'"]) assert.ok(html.includes(directive));
  assert.match(html, /name="referrer" content="no-referrer"/);
  assert.match(html, /<noscript>/);
  assert.match(html, /rel="canonical" href="https:\/\/ipusiron.github.io\/disc-detainer-explorer\/"/);
  for (const name of ['og:title', 'og:description', 'og:url', 'og:image']) assert.ok(html.includes(`property="${name}"`));
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  const resources = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(p => !p.startsWith('https:'));
  for (const file of resources) assert.ok(fs.existsSync(path.join(root, file)), file);
  assert.doesNotMatch(html, /<script(?![^>]*src=)[^>]*>/);
  assert.doesNotMatch(html, /unsafe-inline|unsafe-eval|shape-review|id="review"/);
});

test('README metadata and public links describe Day134', () => {
  const ja = read('README.md');
  const en = read('README.en.md');
  for (const text of ['id: day134', 'slug: disc-detainer-explorer', 'difficulty: 2', 'hub: true', '物理的セキュリティ', 'Physical Security']) assert.ok(ja.includes(text), text);
  for (const [text, language] of [[ja, 'ja'], [en, 'en']]) {
    assert.ok(text.includes('https://github.com/ipusiron/disc-detainer-explorer'));
    assert.ok(text.includes(language === 'ja' ? 'https://hackinglab.online/#day134' : 'https://hackinglab.online/?lang=en#day134'));
    assert.ok(text.includes('ハッカーの学校 鍵開けの教科書'));
    assert.ok(text.includes('サイバー忍者入門'));
    const images = [...text.matchAll(/!\[[^\]]*\]\((assets\/[^)]+)\)/g)].map(m => m[1]);
    assert.equal(images.length, 2);
    for (const file of images) {
      const bytes = fs.readFileSync(path.join(root, file));
      assert.ok(bytes.length > 1000, file);
      assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file);
    }
  }
});

test('runtime has no prototype links or network submission interfaces', () => {
  const files = fs.readdirSync(root).filter(f => f.endsWith('.js'));
  for (const file of files) {
    const code = read(file);
    assert.doesNotMatch(code, /shape-review\.html|Interactive local teaching prototype|GitHub is a proposed link/);
    assert.doesNotMatch(code, /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|\beval\s*\(/);
    assert.doesNotMatch(code, /[A-Z]:[\\/](?:Dropbox|ipusiron-work|try200)/);
  }
  const app = read('app.js');
  assert.ok(app.includes('href="https://github.com/ipusiron/disc-detainer-explorer"'));
  for (const match of app.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) assert.match(match[0], /rel="noopener noreferrer"/);
});
