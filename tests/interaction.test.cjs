'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createContext, runInContext } = require('node:vm');
const root = join(__dirname, '..');

// Minimal stand-ins for the few DOM features the controllers touch.
function fakeElement(extra = {}) {
  return {
    dataset: {}, handlers: {}, attributes: {}, textContent: '', innerHTML: '', value: '',
    firstElementChild: null,
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener(type, fn) { this.handlers[type] = fn; },
    removeEventListener() {},
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return this.attributes[name]; },
    hasAttribute(name) { return name in this.attributes; },
    focus() {}, setPointerCapture() {}, releasePointerCapture() {}, hasPointerCapture() { return false; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 360, height: 340 }; },
    ...extra
  };
}

function context(files) {
  const media = { matches: false, addEventListener() {}, removeEventListener() {} };
  const ctx = createContext({
    matchMedia: () => media, addEventListener() {}, removeEventListener() {},
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    document: { addEventListener() {}, removeEventListener() {}, createElement: () => fakeElement() }
  });
  for (const file of files) runInContext(readFileSync(join(root, file), 'utf8'), ctx, { filename: file });
  return ctx;
}

test('pattern grid arrow keys stay put at the edge of the 3 × 3 table', () => {
  const ctx = context(['pattern-motion.js']);
  const cells = Array.from({ length: 9 }, () => fakeElement({ querySelector: () => ({ textContent: 'X–X' }) }));
  const table = fakeElement({ querySelectorAll: () => cells, closest: () => ({ after() {} }) });
  const controls = {};
  ctx.document.createElement = () => fakeElement({
    querySelector(selector) { return controls[selector] ||= fakeElement(); }
  });
  const pattern = ctx.PatternMotion.mount({ querySelector: () => table }, { lang: 'en' });
  const press = key => { table.handlers.keydown({ key, preventDefault() {} }); return pattern.getState().index; };
  assert.equal(press('Home'), 0);
  assert.equal(press('ArrowDown'), 3);
  assert.equal(press('ArrowDown'), 6);
  assert.equal(press('ArrowDown'), 6, 'Down on the bottom row must not jump to the last cell');
  assert.equal(press('ArrowRight'), 7);
  assert.equal(press('ArrowDown'), 7);
  assert.equal(press('Home'), 0);
  assert.equal(press('ArrowRight'), 1);
  assert.equal(press('ArrowUp'), 1, 'Up on the top row must not move sideways');
  assert.equal(press('End'), 8);
  assert.equal(press('ArrowRight'), 8);
  pattern.dispose();
});

test('dragging back after a blocked turn responds without a dead zone', () => {
  const ctx = context(['motion-model.js', 'disc-geometry.js', 'learning-motion.js']);
  ctx.Day134KeyViewer = {
    insertionView: () => ({ x: 0, y: 0, width: 1, height: 1, href: '', cutCentres: [0, 1, 2, 3, 4] })
  };
  const front = fakeElement();
  const side = fakeElement({ attributes: { 'data-motion-insert': '' } });
  const nodes = { '[data-motion-turn]': front, '[data-motion-insert]': side };
  const host = fakeElement({
    dataset: { learningMotion: 'interaction-test', motionMode: 'key' },
    querySelector(selector) { return nodes[selector] ||= fakeElement(); },
    querySelectorAll: () => [front, side]
  });
  const motion = ctx.LearningMotion.mount(host, { lang: 'en', key: 'A' });
  const key = (surface, name) => surface.handlers.keydown({ key: name, preventDefault() {} });
  key(side, 'End');
  key(front, 'End');
  assert.equal(motion.getState().theta, 90);
  assert.equal(motion.getState().aligned, false);

  // The front view rotates about (180, 165); screen angles grow clockwise.
  const at = degrees => ({
    pointerId: 1, button: 0, preventDefault() {}, target: { closest: () => null },
    clientX: 180 + 100 * Math.cos(degrees * Math.PI / 180),
    clientY: 165 + 100 * Math.sin(degrees * Math.PI / 180)
  });
  front.handlers.pointerdown(at(0));
  front.handlers.pointermove(at(30));
  front.handlers.pointermove(at(60));
  assert.equal(motion.getState().theta, 90, 'key A cannot turn past the stop');
  front.handlers.pointermove(at(30));
  assert.ok(Math.abs(motion.getState().theta - 60) < 1e-6, 'turning back must move the key immediately');
  front.handlers.pointerup(at(30));
  motion.dispose();
});
