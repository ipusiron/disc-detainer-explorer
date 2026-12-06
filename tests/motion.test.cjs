'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const m = require('../motion-model.js');
const root = path.resolve(__dirname, '..');

test('a partially inserted key cannot rotate any disc', () => {
  const s = m.initial('B');
  m.insertion(s, 0.7);
  m.action(s, 155);
  assert.equal(s.theta, 0);
  assert.deepEqual(s.delta, [0, 0, 0, 0, 0]);
  assert.equal(s.bar, 0);
  assert.equal(s.plug, 0);
});

test('matching key has free play before contact at position 3', () => {
  const s = m.initial('B', true);
  m.turn(s, 35);
  assert.equal(s.delta[2], 0);
  m.turn(s, 36);
  assert.equal(s.delta[2], 0);
  m.turn(s, 60);
  assert.equal(s.delta[2], 24);
});

test('all gates must align before the sidebar retracts', () => {
  for (const [key, gate, count] of [['A', 18, 4], ['B', 0, 5], ['C', -18, 4]]) {
    const s = m.initial(key, true);
    m.action(s, 90);
    assert.equal(m.gates(s)[2], gate);
    assert.equal(m.gates(s).filter(v => v === 0).length, count);
    assert.equal(s.bar, 0);
    assert.equal(s.plug, 0);
    m.action(s, 155);
    assert.equal(s.bar, key === 'B' ? 1 : 0);
    assert.equal(s.plug, key === 'B' ? 45 : 0);
  }
});

test('sidebar retraction finishes before plug rotation begins', () => {
  const s = m.initial('B', true);
  m.action(s, 100);
  assert.equal(s.bar, 0.5);
  assert.equal(s.plug, 0);
  m.action(s, 110);
  assert.equal(s.bar, 1);
  assert.equal(s.plug, 0);
  m.action(s, 125);
  assert.equal(s.plug, 15);
});

test('turning back takes up play before the return edge pushes', () => {
  const s = m.initial('B', true);
  m.turn(s, 70);
  assert.equal(s.delta[2], 34);
  m.turn(s, 50);
  assert.equal(s.delta[2], 34);
  m.turn(s, 20);
  assert.equal(s.delta[2], 20);
});

test('an operated key cannot be withdrawn and reset restores initial state', () => {
  const s = m.initial('B', true);
  m.action(s, 155);
  m.insertion(s, 0);
  assert.equal(s.x, 1);
  const reset = m.initial('B');
  assert.deepEqual([reset.x, reset.theta, reset.bar, reset.plug], [0, 0, 0, 0]);
});

test('Japanese and English README numerical examples match the model', () => {
  for (const file of ['README.md', 'README.en.md']) {
    const readme = fs.readFileSync(path.join(root, file), 'utf8');
    for (const key of ['A', 'B', 'C']) {
      const s = m.initial(key, true);
      m.turn(s, 90);
      const gate = m.gates(s)[2];
      const gateText = gate < 0 ? `−${Math.abs(gate)}` : gate > 0 ? `+${gate}` : '0';
      const count = m.gates(s).filter(v => v === 0).length;
      assert.ok(readme.includes(`| ${key} | ${m.KEYS[key][2]}° | ${gateText}° | ${count}/5 |`), file);
    }
    for (const value of [3 ** 7, 3 ** 6]) assert.ok(readme.includes(value.toLocaleString('en-US')), file);
  }
});
