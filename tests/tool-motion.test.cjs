'use strict';
// Semicircular opening and straight T-shaped teaching crossbar. Containment is checked
// geometrically, rather than by reimplementing turn()'s play constraint.
const test = require('node:test');
const assert = require('node:assert/strict');
const m = require('../tool-motion.js');
const disc = require('../disc-geometry.js');
const key = require('../motion-model.js');
const near = (a, b, epsilon = 1e-7) => assert.ok(Math.abs(a - b) <= epsilon, `${a} != ${b}`);
const rotate = ([x, y], angle) => {
  const r = angle * Math.PI / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

function fits(state, roundedPath = false) {
  let points;
  if (roundedPath) {
    const values = m.tipPath().match(/-?\d+(?:\.\d+)?/g).map(Number);
    points = [];
    for (let i = 0; i < values.length; i += 2) {
      points.push(rotate([values[i], values[i + 1]], state.angle));
    }
  } else points = m.tipPoints(state.angle);
  assert.ok(points.length >= 4, 'working tip has a closed polygon outline');
  // Only displayed path vertices are rounded to three decimals.
  const epsilon = roundedPath ? 0.001 : 1e-7;
  for (let i = 0; i < points.length; i++) {
    const next = points[(i + 1) % points.length];
    const midpoint = [(points[i][0] + next[0]) / 2, (points[i][1] + next[1]) / 2];
    for (const point of [points[i], midpoint]) {
      const [x, y] = rotate(point, -state.discAngle);
      assert.ok(Number.isFinite(x) && Number.isFinite(y), 'finite tip position');
      assert.ok(y <= epsilon, `tip enters the solid upper half: ${y}`);
      assert.ok(Math.hypot(x, y) <= 53 + epsilon, 'tip stays inside the opening circle');
    }
  }
}

function advance(previous, angle) {
  const original = JSON.stringify(previous);
  const next = m.turn(previous, angle);
  assert.equal(JSON.stringify(previous), original, 'turn does not mutate its input');
  assert.ok(next.angle >= 0 && next.angle <= 90, 'tool angle stays in its teaching range');
  assert.ok(Object.values(next).every(Number.isFinite), 'finite state');
  near(next.depth, previous.depth);
  fits(next);
  fits(next, true);
  // An orientation already strictly inside the previous aperture cannot push
  // the disc. This is a geometric oracle, not a duplicate clamp calculation.
  const candidate = m.tipPoints(next.angle).map(point => rotate(point, -previous.discAngle));
  if (candidate.every(([, y]) => y < -1e-6)) near(next.discAngle, previous.discAngle);
  return next;
}

test('the tool uses the shared semicircular disc and key lesson gate', () => {
  assert.equal(disc.holeRadius, 53);
  assert.equal(m.geometry.holeRadius, disc.holeRadius);
  assert.equal(m.holePath, 'M-53 0 A53 53 0 0 1 53 0 Z');
  assert.equal(m.holePath, disc.holePath);
  assert.equal(m.geometry.gate, key.gate0[2]);
  assert.equal(m.discPath, disc.contour(key.gate0[2]));
});

test('the straight rectangular crossbar has clearance inside the semicircular opening', () => {
  const state = m.initial();
  near(state.angle, 0);
  near(state.discAngle, 0);
  fits(state);
  assert.equal(m.contactPoint(state.angle, state.discAngle), null);
  const points = m.tipPoints();
  assert.equal(points.length, 4, 'four vertices define the straight crossbar');
  const edges = points.map(([x, y], i) => {
    const next = points[(i + 1) % points.length];
    return [next[0] - x, next[1] - y];
  });
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i], next = edges[(i + 1) % edges.length];
    assert.ok(Math.hypot(...edge) > 0, 'each edge has length');
    assert.ok(Math.abs(edge[0]) < 1e-7 || Math.abs(edge[1]) < 1e-7,
      'unrotated crossbar edges are straight horizontal or vertical lines');
    near(edge[0] * next[0] + edge[1] * next[1], 0);
    near(edge[0], -edges[(i + 2) % edges.length][0]);
    near(edge[1], -edges[(i + 2) % edges.length][1]);
  }
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  assert.ok(Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys),
    'crossbar is wider than it is thick');
  near(Math.min(...xs), -Math.max(...xs));
  assert.ok(Math.max(...ys) < 0, 'initial crossbar is clear of the straight edge');
  const radii = points.map(([x, y]) => Math.hypot(x, y));
  assert.ok(Math.max(...radii) < disc.holeRadius, 'all corners avoid the circular edge');
});

test('rectangle geometry independently gives the two 20-degree contact limits', () => {
  // Keep the disc fixed: before the limit all vertices fit; beyond it, a
  // corner would enter solid metal. This does not call turn() or its clamp.
  for (const direction of [-1, 1]) {
    const boundaryY = angle => Math.max(...m.tipPoints(direction * angle).map(([, y]) => y));
    assert.ok(boundaryY(19.99) < 0, 'free play before contact');
    near(boundaryY(20), 0);
    assert.ok(boundaryY(20.01) > 0, 'turning past contact requires disc movement');
    const touching = m.tipPoints(direction * 20).filter(([, y]) => Math.abs(y) < 1e-7);
    assert.equal(touching.length, 1, 'one corner makes first contact');
    near(Math.hypot(...touching[0]), 41);
  }
});

test('contact markers coincide with a crossbar corner on the straight opening edge', () => {
  let state = m.initial();
  for (const angle of [20, 21, 45, 90, 80, 50, 49, 0, 40, 41]) {
    state = advance(state, angle);
    const point = m.contactPoint(state.angle, state.discAngle);
    if (!point) continue;
    assert.ok(m.tipPoints(state.angle).some(vertex => Math.hypot(vertex[0] - point[0], vertex[1] - point[1]) < 1e-7),
      'marker is on an actual corner, not an unrelated schematic point');
    const local = rotate(point, -state.discAngle);
    near(local[1], 0);
    near(Math.abs(local[0]), 41);
  }
});

test('forward contact begins at 20 degrees and then pushes the disc', () => {
  let state = advance(m.initial(), 19.99);
  near(state.discAngle, 0);
  assert.equal(m.contactPoint(state.angle, state.discAngle), null);
  state = advance(state, 20);
  near(state.discAngle, 0);
  const contact = rotate(m.contactPoint(state.angle, state.discAngle), -state.discAngle);
  near(contact[0], 41);
  near(contact[1], 0);
  state = advance(state, 21);
  near(state.discAngle, 1);
  const following = rotate(m.contactPoint(state.angle, state.discAngle), -state.discAngle);
  near(following[0], 41);
  near(following[1], 0);
});

test('reversing consumes free play before the opposite end makes contact', () => {
  let state = advance(m.initial(), 90);
  near(state.discAngle, 70);
  for (const angle of [80, 60, 50.01]) {
    state = advance(state, angle);
    near(state.discAngle, 70);
    assert.equal(m.contactPoint(state.angle, state.discAngle), null);
  }
  state = advance(state, 50);
  near(state.discAngle, 70);
  const contact = rotate(m.contactPoint(state.angle, state.discAngle), -state.discAngle);
  near(contact[0], -41);
  near(contact[1], 0);
  state = advance(state, 49);
  near(state.discAngle, 69);
  state = advance(state, 0);
  near(state.discAngle, 20); // Returning the tool is not a reset of the disc.
  state = advance(state, 40);
  near(state.discAngle, 20);
  state = advance(state, 41);
  near(state.discAngle, 21);
});

test('sweeps and seeded direction changes cannot penetrate the disc', () => {
  let state = m.initial();
  for (let angle = 0; angle <= 90; angle += 0.25) state = advance(state, angle);
  for (let angle = 90; angle >= 0; angle -= 0.25) state = advance(state, angle);
  let seed = 134;
  for (let i = 0; i < 1000; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    state = advance(state, (seed / 4294967296) * 180 - 45);
  }
});

test('angle bounds clamp while non-finite requests preserve the current angle', () => {
  const initial = advance(m.initial(), 65);
  near(advance(initial, -999).angle, 0);
  near(advance(initial, 999).angle, 90);
  for (const value of [NaN, Infinity, -Infinity, undefined, 'not-an-angle']) {
    const state = advance(initial, value);
    near(state.angle, initial.angle);
    near(state.discAngle, initial.discAngle);
  }
});

test('depth changes preserve angle, contact and the input state', () => {
  const initial = advance(m.initial(), 65);
  const original = JSON.stringify(initial);
  const contact = m.contactPoint(initial.angle, initial.discAngle);
  for (const depth of [-5, 0, 0.35, 1, 5]) {
    const state = m.slide(initial, depth);
    assert.equal(JSON.stringify(initial), original, 'slide does not mutate its input');
    near(state.angle, initial.angle);
    near(state.discAngle, initial.discAngle);
    assert.deepEqual(m.contactPoint(state.angle, state.discAngle), contact);
    near(state.depth, depth < 0 ? 0 : depth > 1 ? 1 : depth);
    fits(state);
  }
  for (const depth of [NaN, Infinity, -Infinity, undefined]) {
    near(m.slide(initial, depth).depth, initial.depth);
  }
});

test('projected T-shaped head faces stay finite and inside the tool SVG', () => {
  for (let angle = 0; angle <= 90; angle++) {
    const faces = m.projectedHead(angle);
    assert.ok(faces.length > 3, 'crossbar surfaces and connecting sides are present');
    for (const face of faces) {
      assert.ok(Number.isFinite(face.z), 'finite painter-order depth');
      assert.ok(face.points.length >= 3, 'face is a polygon');
      for (const [x, y] of face.points) {
        assert.ok(Number.isFinite(x) && Number.isFinite(y), 'finite projected point');
        assert.ok(x >= 0 && x <= 360 && y >= 0 && y <= 480, 'inside the tool SVG');
      }
    }
  }
});
