'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const script = readFileSync(join(__dirname, '..', 'app.js'), 'utf8');

// Exercise the actual page navigation with only the header, tabs and help dialog.
function openPage(history) {
  const elements = new Map();
  const document = {
    documentElement: { dataset: {} },
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, {
        id, dataset: { tab: id.slice(4) }, handlers: {}, isConnected: true,
        addEventListener(type, handler) { this.handlers[type] = handler; },
        focus() { document.activeElement = this; },
        querySelectorAll() { return []; },
        showModal() { this.open = true; },
        close() { this.open = false; this.handlers.close(); }
      });
      return elements.get(id);
    },
    querySelector() { return null; },
    querySelectorAll(selector) {
      return ['[data-tab]', '[role="tab"]'].includes(selector)
        ? ['tab-intro', 'tab-learn'].map(id => this.getElementById(id)) : [];
    }
  };
  const ctx = {
    document, history, URLSearchParams, location: { search: '', hash: '', href: 'https://example.test/' },
    scrollY: 0, scrollTo() {}, addEventListener() {}
  };
  ctx.window = ctx;
  runInNewContext(script, ctx);
  return id => document.getElementById(id);
}

test('blocked history writes leave the initial page and subsequent tabs usable', () => {
  const deny = () => { throw new DOMException('Unavailable', 'SecurityError'); };
  const el = openPage({ replaceState: deny, pushState: deny });
  assert.match(el('app').innerHTML, /aria-labelledby="tab-intro"/);
  el('tab-learn').handlers.click();
  assert.match(el('app').innerHTML, /aria-labelledby="tab-learn"/);
  el('tab-intro').handlers.click();
  assert.match(el('app').innerHTML, /aria-labelledby="tab-intro"/);
});

test('normal navigation writes the route and unrelated exceptions remain visible', () => {
  const routes = [];
  const el = openPage({ replaceState() {}, pushState(_state, _title, url) { routes.push(url); } });
  el('tab-learn').handlers.click();
  assert.deepEqual(routes, ['#learn']);
  assert.throws(() => openPage({ replaceState() { throw new TypeError('unexpected'); } }), /unexpected/);
});

test('opening Help again starts at the top even when its heading is sticky', () => {
  const el = openPage({ replaceState() {} });
  el('help-open').handlers.click();
  el('help').scrollTop = 420;
  el('help-close').handlers.click();
  el('help-open').handlers.click();
  assert.equal(el('help').scrollTop, 0);
});
