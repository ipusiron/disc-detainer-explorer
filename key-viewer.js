/* Original teaching geometry. No product dimensions or lock operation are implied. */
(function (global) {
  'use strict';

  const PI = Math.PI;
  const DEG = PI / 180;
  const EPS = 1e-8;
  const ALPHAS = Object.freeze([0, 54, 36, 72, 0]);
  const RADIUS = 27;
  const COLOURS = {
    shaft: [57, 139, 183], cut: [127, 194, 226], selected: [163, 217, 240],
    shoulder: [71, 151, 193], end: [153, 209, 234], bow: [58, 142, 184],
    wall: [42, 115, 157], hole: [32, 91, 125]
  };
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => {
    const length = Math.hypot(...a);
    return length > EPS ? a.map(v => v / length) : [0, 0, 0];
  };
  const point = (x, angle, r = RADIUS) => [x, r * Math.cos(angle * DEG), r * Math.sin(angle * DEG)];

  function bowOutline() {
    const result = [[18, 18], [-7, 18], [-16, 32]];
    const arc = (x, y, start) => {
      for (let i = 1; i <= 12; i++) {
        const a = (start + 90 * i / 12) * DEG;
        result.push([x + 26 * Math.cos(a), y + 26 * Math.sin(a)]);
      }
    };
    arc(-42, 32, 0);
    result.push([-119, 58]);
    arc(-119, 32, 90);
    result.push([-145, -32]);
    arc(-119, -32, 180);
    result.push([-42, -58]);
    arc(-42, -32, 270);
    result.push([-7, -18], [18, -18]);
    return result;
  }

  function createMesh(alphas = ALPHAS) {
    if (!Array.isArray(alphas) || alphas.length !== 5 ||
        !alphas.every(a => Number.isFinite(a) && a >= 0 && a <= 90)) {
      throw new TypeError('Five cut angles between 0 and 90 degrees are required');
    }
    const triangles = [];
    const edges = [];
    const markers = [];
    const segments = [{x0: 0, x1: 28, alpha: 0, position: 0}];
    const triangle = (a, b, c, normalHint, material, part) => {
      let normal = unit(cross(sub(b, a), sub(c, a)));
      if (Math.hypot(...normal) < EPS) return;
      if (dot(normal, normalHint) < 0) {
        [b, c] = [c, b];
        normal = normal.map(v => -v);
      }
      triangles.push({points: [a, b, c], normal, colour: COLOURS[material], part});
    };
    const quad = (a, b, c, d, normal, material, part) => {
      triangle(a, b, c, normal, material, part);
      triangle(a, c, d, normal, material, part);
    };
    const edgeLoop = (points, selected = false, normal = null) => {
      points.forEach((p, i) => edges.push({a: p, b: points[(i + 1) % points.length], selected, normal}));
    };
    alphas.forEach((alpha, index) => {
      const x0 = 28 + index * 58;
      segments.push({x0, x1: x0 + 46, alpha, position: index + 1});
      if (index < 4) segments.push({x0: x0 + 46, x1: x0 + 58, alpha: 0, position: 0});
    });
    segments.push({x0: 306, x1: 332, alpha: 0, position: 0});

    for (const segment of segments) {
      const {x0, x1, alpha, position} = segment;
      const end = 180 - alpha;
      const steps = Math.round(end / 3);
      for (let i = 0; i < steps; i++) {
        const a = end * i / steps;
        const b = end * (i + 1) / steps;
        const mid = (a + b) * DEG / 2;
        quad(point(x0, a), point(x1, a), point(x1, b), point(x0, b),
          [0, Math.cos(mid), Math.sin(mid)], 'shaft', 'shaft-curve');
      }
      quad([x0, 0, 0], point(x0, 0), point(x1, 0), [x1, 0, 0], [0, 0, -1], 'shaft', 'shaft-flat');
      const cut = [[x0, 0, 0], [x1, 0, 0], point(x1, end), point(x0, end)];
      const normal = [0, -Math.sin(end * DEG), Math.cos(end * DEG)];
      quad(...cut, normal, position === 3 ? 'selected' : 'cut', 'cut-' + position);
      if (position) {
        edgeLoop(cut, position === 3, normal);
        markers.push({position, point: point((x0 + x1) / 2, end, RADIUS * 0.62), normal});
      }
    }
    // Only the difference between adjacent sectors is an exposed axial wall.
    for (let i = 1; i < segments.length; i++) {
      const left = segments[i - 1];
      const right = segments[i];
      const a = 180 - left.alpha;
      const b = 180 - right.alpha;
      const low = Math.min(a, b);
      const high = Math.max(a, b);
      const steps = Math.round((high - low) / 3);
      for (let j = 0; j < steps; j++) {
        triangle([right.x0, 0, 0], point(right.x0, low + (high - low) * j / steps),
          point(right.x0, low + (high - low) * (j + 1) / steps),
          [a > b ? 1 : -1, 0, 0], 'shoulder', 'shoulder');
      }
    }
    for (const x of [0, 332]) {
      for (let a = 0; a < 180; a += 3) {
        triangle([x, 0, 0], point(x, a), point(x, a + 3), [x ? 1 : -1, 0, 0], 'end', x ? 'tip' : 'heel');
      }
    }

    // Triangulate the bow as a ring, leaving a real circular through-hole.
    const outer = bowOutline();
    const centre = [-85, 0];
    const angles = outer.map(p => (Math.atan2(p[1], p[0] + 85) + 2 * PI) % (2 * PI));
    for (let i = 0; i < 120; i++) angles.push(i * PI / 60);
    angles.sort((a, b) => a - b);
    const unique = angles.filter((a, i) => !i || a - angles[i - 1] > EPS);
    const outerRing = [];
    const innerRing = [];
    const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
    for (const angle of unique) {
      const direction = [Math.cos(angle), Math.sin(angle)];
      let distance = Infinity;
      outer.forEach((a, i) => {
        const b = outer[(i + 1) % outer.length];
        const edge = sub(b, a);
        const relative = sub(a, centre);
        const denominator = cross2(direction, edge);
        if (Math.abs(denominator) < EPS) return;
        const t = cross2(relative, edge) / denominator;
        const u = cross2(relative, direction) / denominator;
        if (t > 0 && u >= -EPS && u <= 1 + EPS) distance = Math.min(distance, t);
      });
      if (!Number.isFinite(distance) || distance <= 27) throw new Error('Invalid bow ring');
      outerRing.push([centre[0] + direction[0] * distance, direction[1] * distance]);
      innerRing.push([centre[0] + direction[0] * 27, direction[1] * 27]);
    }
    const atZ = (p, z) => [p[0], p[1], z];
    for (let i = 0; i < outerRing.length; i++) {
      const j = (i + 1) % outerRing.length;
      for (const z of [-5, 5]) {
        quad(atZ(outerRing[i], z), atZ(outerRing[j], z), atZ(innerRing[j], z), atZ(innerRing[i], z),
          [0, 0, Math.sign(z)], 'bow', 'bow-face');
      }
      for (const inner of [false, true]) {
        const ring = inner ? innerRing : outerRing;
        const a = ring[i];
        const b = ring[j];
        const sign = inner ? -1 : 1;
        quad(atZ(a, -5), atZ(b, -5), atZ(b, 5), atZ(a, 5),
          [sign * (b[1] - a[1]), sign * (a[0] - b[0]), 0], inner ? 'hole' : 'wall', inner ? 'bow-hole' : 'bow-wall');
      }
    }
    for (const z of [-5, 5]) {
      edgeLoop(outerRing.map(p => atZ(p, z)));
      edgeLoop(innerRing.map(p => atZ(p, z)));
    }
    return {triangles, edges, markers, segments, bowOuter: outer, holeRadius: 27, shaftRadius: RADIUS};
  }

  function multiply(a, b) {
    return [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
    ];
  }
  function rotate(p, q) {
    const t = cross(q.slice(0, 3), p).map(v => v * 2);
    const c = cross(q.slice(0, 3), t);
    return p.map((v, i) => v + q[3] * t[i] + c[i]);
  }
  function axisAngle(axis, angle) {
    return [...axis.map(v => v * Math.sin(angle / 2)), Math.cos(angle / 2)];
  }
  function cameraQuaternion(direction) {
    const z = unit(direction);
    const x = unit(Math.abs(z[0]) > 0.99 ? [0, 1, 0] : [1 - z[0] * z[0], -z[0] * z[1], -z[0] * z[2]]);
    const y = cross(z, x);
    const m = [x, y, z];
    const trace = m[0][0] + m[1][1] + m[2][2];
    let q;
    if (trace > 0) {
      const s = Math.sqrt(trace + 1) * 2;
      q = [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4];
    } else {
      let i = 0;
      if (m[1][1] > m[0][0]) i = 1;
      if (m[2][2] > m[i][i]) i = 2;
      const j = (i + 1) % 3;
      const k = (i + 2) % 3;
      const s = Math.sqrt(1 + m[i][i] - m[j][j] - m[k][k]) * 2;
      q = [0, 0, 0, (m[k][j] - m[j][k]) / s];
      q[i] = s / 4;
      q[j] = (m[i][j] + m[j][i]) / s;
      q[k] = (m[i][k] + m[k][i]) / s;
    }
    return unit(q);
  }
  const PRESETS = Object.freeze({
    initial: cameraQuaternion([0.18, -0.68, -0.79]),
    front: cameraQuaternion([0, 0, -1]),
    tip: cameraQuaternion([1, 0, 0])
  });
  function presetFor(q) {
    return Object.keys(PRESETS).find(name => Math.abs(dot(q, PRESETS[name])) > 1 - 1e-10) || 'custom';
  }
  function normaliseState(state) {
    const q = state && state.version === 1 && state.quaternion;
    const length = Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) ? Math.hypot(...q) : 0;
    const valid = Number.isFinite(length) && length > EPS;
    const normalised = valid ? (Math.abs(length - 1) < 1e-12 ? [...q] : unit(q)) : [...PRESETS.initial];
    const zoom = state && Number.isFinite(state.zoom) ? Math.max(1, Math.min(3, state.zoom)) : 1;
    return {version: 1, quaternion: normalised, zoom};
  }

  function projectMesh(mesh, q, width, height, zoom = 1) {
    const transformed = mesh.triangles.map(t => ({
      ...t, points: t.points.map(p => rotate(p, q)), normal: rotate(t.normal, q)
    }));
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    transformed.forEach(t => t.points.forEach(p => {
      minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
      minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
    }));
    const margin = Math.min(width, height) * 0.12;
    const scale = Math.min((width - 2 * margin) / (maxX - minX), (height - 2 * margin) / (maxY - minY)) * zoom;
    const focus = rotate(mesh.markers.find(m => m.position === 3).point, q);
    const weight = (zoom - 1) / 2;
    const centreX = (minX + maxX) / 2 * (1 - weight) + focus[0] * weight;
    const centreY = (minY + maxY) / 2 * (1 - weight) + focus[1] * weight;
    const project = p => [width / 2 + (p[0] - centreX) * scale,
      height / 2 - (p[1] - centreY) * scale, p[2]];
    transformed.forEach(t => { t.points = t.points.map(project); });
    return {
      triangles: transformed,
      edges: mesh.edges.map(e => ({...e, a: project(rotate(e.a, q)), b: project(rotate(e.b, q)),
        normal: e.normal ? rotate(e.normal, q) : null})),
      markers: mesh.markers.map(m => ({...m, point: project(rotate(m.point, q)), normal: rotate(m.normal, q)})),
      scale
    };
  }

  // Orthographic triangle rasterization with an explicit depth buffer. Face order
  // cannot paint the bow over the tip or fill the through-hole from another view.
  function rasterize(triangles, width, height, pixels, depths) {
    pixels.fill(0);
    depths.fill(-Infinity);
    const light = unit([-0.35, 0.6, 1]);
    for (const face of triangles) {
      const [a, b, c] = face.points;
      const area = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(area) < EPS) continue;
      const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const maxX = Math.min(width - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const maxY = Math.min(height - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const brightness = 0.54 + 0.46 * Math.max(0, dot(face.normal, light));
      const colour = face.colour.map(v => Math.round(v * brightness));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const px = x + 0.5, py = y + 0.5;
          const u = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / area;
          const v = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / area;
          const w = 1 - u - v;
          if (u < -EPS || v < -EPS || w < -EPS) continue;
          const z = u * a[2] + v * b[2] + w * c[2];
          const index = y * width + x;
          if (z <= depths[index]) continue;
          depths[index] = z;
          const offset = index * 4;
          pixels[offset] = colour[0]; pixels[offset + 1] = colour[1]; pixels[offset + 2] = colour[2];
          pixels[offset + 3] = 255;
        }
      }
    }
  }

  function rasterEdges(edges, width, height, pixels, depths, dpr) {
    for (const edge of edges) {
      // Cut-plane annotations follow the visible face; they must not peek
      // around the tip silhouette when that face is edge-on or facing away.
      if (edge.normal && edge.normal[2] <= 0.04) continue;
      const length = Math.ceil(Math.hypot(edge.b[0] - edge.a[0], edge.b[1] - edge.a[1]));
      const radius = edge.selected ? Math.max(1, Math.floor(dpr)) : 0;
      const colour = edge.selected ? [221, 117, 19] : [30, 87, 120];
      for (let i = 0; i <= length; i++) {
        const t = length ? i / length : 0;
        const p = edge.a.map((v, k) => v + (edge.b[k] - v) * t);
        const x = Math.round(p[0]), y = Math.round(p[1]);
        for (let oy = -radius; oy <= radius; oy++) {
          for (let ox = -radius; ox <= radius; ox++) {
            const xx = x + ox, yy = y + oy;
            if (xx < 0 || xx >= width || yy < 0 || yy >= height) continue;
            const index = yy * width + xx;
            if (p[2] < depths[index] - 0.6) continue;
            const k = index * 4;
            pixels[k] = colour[0]; pixels[k + 1] = colour[1]; pixels[k + 2] = colour[2]; pixels[k + 3] = 255;
          }
        }
      }
    }
  }

  // The insertion scene uses this same mesh, at a fixed scale and with its long
  // axis horizontal. Auto-fitting each angle would make the key change size.
  const INSERTION_BOUNDS = Object.freeze({x: -149, y: -62, width: 485, height: 124});
  const INSERTION_CAMERA = cameraQuaternion([0, -0.68, -0.79]);
  function projectInsertion(mesh, angle, density = 1.5) {
    const q = multiply(INSERTION_CAMERA, axisAngle([1, 0, 0], angle * DEG));
    const b = INSERTION_BOUNDS;
    const project = p => {
      const r = rotate(p, q);
      return [(r[0] - b.x) * density, (b.y + b.height - r[1]) * density, r[2]];
    };
    return {
      width: Math.ceil(b.width * density), height: Math.ceil(b.height * density),
      triangles: mesh.triangles.map(t => ({...t, points: t.points.map(project), normal: rotate(t.normal, q)})),
      edges: mesh.edges.map(e => ({...e, a: project(e.a), b: project(e.b), normal: e.normal ? rotate(e.normal, q) : null}))
    };
  }
  let insertionCache = null;
  function insertionView(alphas, angle) {
    const signature = alphas.join(',');
    if (!insertionCache || insertionCache.signature !== signature) {
      const mesh = createMesh(alphas);
      const canvas = global.document.createElement('canvas');
      const context = canvas.getContext('2d', {alpha: true});
      if (!context) throw new Error('Canvas 2D is unavailable');
      insertionCache = {signature, mesh, canvas, context, angle: null, result: null};
    }
    const c = insertionCache;
    if (c.angle === angle) return c.result;
    const projected = projectInsertion(c.mesh, angle);
    if (!c.image) {
      c.canvas.width = projected.width; c.canvas.height = projected.height;
      c.image = c.context.createImageData(projected.width, projected.height);
      c.depths = new Float32Array(projected.width * projected.height);
    }
    rasterize(projected.triangles, projected.width, projected.height, c.image.data, c.depths);
    rasterEdges(projected.edges, projected.width, projected.height, c.image.data, c.depths, 1.5);
    c.context.putImageData(c.image, 0, 0);
    c.angle = angle;
    c.result = {...INSERTION_BOUNDS, href: c.canvas.toDataURL('image/png'),
      cutCentres: c.mesh.markers.map(m => m.point[0])};
    return c.result;
  }

  let instance = 0;
  const TEXT = {
    ja: {
      hint: 'ドラッグや矢印キーで回転。自動回転は1周で止まります。', front: '正面', tip: '先端から見る', initial: '最初の向き', custom: '自由な向き',
      nearTip: '手前：軸の先端', farBow: '奥：つまみの側面',
      tipNote: '鍵の長さ方向が重なって見えています。奥も同じ縮尺で描いています。少しドラッグすると、先端とつまみの間にある軸を確認できます。',
      clippedNote: '拡大で見切れた部位のラベルは省略しています。',
      reducedHint: 'ドラッグや矢印キーで回転できます。端末の設定に合わせ、自動回転を停止しています。',
      label: '鍵Bの3D模型。ドラッグまたは矢印キーで回転。Homeキーで向きと倍率を最初に戻します。番号は切削位置です。',
      changed: '鍵の向きを変えました。', group: '見る向き', zoomGroup: '表示倍率',
      play: '回転を再生', pause: '一時停止', reset: '最初へ', paused: '自動回転を止めました。', completed: '1周したので自動回転を止めました。', actions: '鍵の表示操作'
    },
    en: {
      hint: 'Drag or use arrow keys to rotate. Automatic rotation stops after one turn.', front: 'Front', tip: 'View from the tip', initial: 'Initial view', custom: 'Custom view',
      nearTip: 'Near: shaft tip', farBow: 'Far: edge of the bow',
      tipNote: "The key's length is hidden in this view. Near and far parts use the same scale. Drag slightly to reveal the shaft between the tip and the bow.",
      clippedNote: 'Labels for parts cropped by the zoom are omitted.',
      reducedHint: 'Drag or use arrow keys to rotate. Automatic rotation is off to respect your motion preference.',
      label: '3D model of key B. Drag or use arrow keys to rotate; Home resets the view and zoom. Numbers identify the cut positions.',
      changed: 'Key view changed.', group: 'View direction', zoomGroup: 'Zoom',
      play: 'Play rotation', pause: 'Pause', reset: 'Reset', paused: 'Automatic rotation stopped.', completed: 'Automatic rotation stopped after one turn.', actions: 'Key display controls'
    }
  };
  const ROTATION_DURATION = 12000;

  function mount(container, options = {}) {
    if (!container || typeof container.replaceChildren !== 'function') throw new TypeError('A viewer container is required');
    const document = container.ownerDocument;
    const win = document.defaultView;
    const text = TEXT[options.lang === 'en' ? 'en' : 'ja'];
    let state = normaliseState(options.state);
    const mesh = createMesh();
    const element = (name, className, content) => {
      const el = document.createElement(name);
      el.className = className;
      if (content) el.textContent = content;
      return el;
    };
    const root = element('div', 'key-viewer');
    const hint = element('p', 'key-viewer-hint', text.hint);
    hint.id = 'key-viewer-hint-' + (++instance);
    const canvas = element('canvas', 'key-viewer-canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', text.label);
    canvas.setAttribute('aria-describedby', hint.id);
    canvas.dataset.view = presetFor(state.quaternion);
    const context = canvas.getContext('2d', {alpha: true});
    if (!context) throw new Error('Canvas 2D is unavailable');
    const frameElement = element('div', 'key-viewer-frame');
    const svgElement = name => document.createElementNS('http://www.w3.org/2000/svg', name);
    const annotations = svgElement('svg');
    annotations.setAttribute('class', 'key-viewer-annotations');
    annotations.setAttribute('aria-hidden', 'true');
    annotations.setAttribute('focusable', 'false');
    annotations.setAttribute('hidden', '');
    const partLabels = ['tip', 'bow'].map((part, index) => {
      const label = element('span', 'key-viewer-part key-viewer-part-' + part, index ? text.farBow : text.nearTip);
      label.id = 'key-viewer-part-' + part + '-' + instance;
      label.dataset.keyPart = part;
      label.hidden = true;
      const group = svgElement('g'), line = svgElement('path'), point = svgElement('circle');
      point.setAttribute('r', '2.5');
      group.append(line, point); annotations.append(group);
      return {part, label, group, line, point};
    });
    const tipNote = element('p', 'key-viewer-tip-note', text.tipNote);
    tipNote.id = 'key-viewer-tip-note-' + instance;
    tipNote.hidden = true;
    frameElement.append(canvas, annotations, ...partLabels.map(p => p.label));
    const controls = element('div', 'key-viewer-controls');
    const viewField = element('div', 'key-viewer-field');
    const viewLabel = element('label', 'key-viewer-label', text.group);
    const viewSelect = element('select', 'key-viewer-select');
    viewSelect.id = 'key-viewer-view-' + instance;
    viewSelect.dataset.keyView = '';
    viewLabel.htmlFor = viewSelect.id;
    for (const name of ['initial', 'front', 'tip', 'custom']) {
      const option = element('option', '', text[name]);
      option.value = name;
      option.disabled = name === 'custom';
      viewSelect.append(option);
    }
    viewSelect.value = canvas.dataset.view;
    viewField.append(viewLabel, viewSelect);
    const status = element('p', 'key-viewer-status');
    status.setAttribute('aria-live', 'polite');
    const zoomControls = element('div', 'key-viewer-field key-viewer-zoom');
    const zoomLabel = element('label', 'key-viewer-label', text.zoomGroup);
    const zoomInput = element('input', 'key-viewer-range');
    zoomInput.id = 'key-viewer-zoom-' + instance;
    zoomInput.type = 'range'; zoomInput.min = '100'; zoomInput.max = '300'; zoomInput.step = '1';
    zoomInput.dataset.keyZoom = '';
    zoomLabel.htmlFor = zoomInput.id;
    const scaleText = element('output', 'key-viewer-scale');
    scaleText.htmlFor = zoomInput.id;
    zoomLabel.append(scaleText);
    const syncZoom = () => {
      const value = Math.round(state.zoom * 100);
      scaleText.textContent = value + '%';
      zoomInput.value = String(value);
      zoomInput.setAttribute('aria-valuetext', value + '%');
    };
    syncZoom();
    zoomControls.append(zoomLabel, zoomInput);
    controls.append(viewField, zoomControls);
    const actions = element('div', 'key-viewer-actions');
    actions.setAttribute('role', 'group');
    actions.setAttribute('aria-label', text.actions);
    const playButton = element('button', 'key-viewer-preset', text.play);
    const resetButton = element('button', 'key-viewer-preset', text.reset);
    playButton.type = 'button'; resetButton.type = 'button';
    playButton.dataset.keyPlay = ''; resetButton.dataset.keyReset = '';
    actions.append(playButton, resetButton);
    root.append(hint, frameElement, actions, controls, tipNote, status);
    container.replaceChildren(root);
    let disposed = false, frame = 0, drag = null;
    let playing = false, cycle = null, lastTime = null;
    const motionPreference = win.matchMedia('(prefers-reduced-motion: reduce)');
    let image = null, depths = null;
    const listeners = [];
    const listen = (target, type, callback) => {
      target.addEventListener(type, callback);
      listeners.push(() => target.removeEventListener(type, callback));
    };
    const getState = () => ({version: 1, quaternion: [...state.quaternion], zoom: state.zoom});
    const changed = () => {
      if (typeof options.onStateChange === 'function') options.onStateChange(getState());
      schedule();
    };
    function setView(name) {
      canvas.dataset.view = name;
      viewSelect.value = name;
    }
    function syncPlayback() {
      playButton.textContent = playing ? text.pause : text.play;
      playButton.setAttribute('aria-pressed', String(playing));
      playButton.disabled = motionPreference.matches;
      root.dataset.playing = String(playing);
      hint.textContent = motionPreference.matches ? text.reducedHint : text.hint;
    }
    function stopPlayback(discardCycle = true) {
      if (playing) status.textContent = text.paused;
      playing = false;
      lastTime = null;
      if (discardCycle) cycle = null;
      syncPlayback();
    }
    function advancePlayback(time) {
      if (!playing) return;
      if (lastTime !== null) cycle.elapsed = Math.min(ROTATION_DURATION, cycle.elapsed + Math.max(0, time - lastTime));
      lastTime = time;
      if (cycle.elapsed >= ROTATION_DURATION) {
        state.quaternion = [...cycle.quaternion];
        setView(cycle.view);
        stopPlayback();
        status.textContent = text.completed;
      } else {
        // Turn about the key's own long axis, retaining its current viewing angle.
        state.quaternion = unit(multiply(cycle.quaternion, axisAngle([1, 0, 0], 2 * PI * cycle.elapsed / ROTATION_DURATION)));
        setView('custom');
      }
      if (typeof options.onStateChange === 'function') options.onStateChange(getState());
    }
    function schedule() {
      if (!disposed && !frame) frame = win.requestAnimationFrame(draw);
    }
    function describeTip(projected, rect, width, height, dpr) {
      const active = !playing && presetFor(state.quaternion) === 'tip';
      annotations.toggleAttribute('hidden', !active);
      tipNote.hidden = !active;
      const describedBy = [hint.id];
      const visibleParts = [];
      if (active) {
        annotations.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
        describedBy.push(tipNote.id);
      }
      partLabels.forEach(({part, label, group, line, point}) => {
        let target = null, best = Infinity;
        if (active) {
          const ideal = [rect.width * (part === 'tip' ? .5 : .16), rect.height * (part === 'tip' ? .42 : .7)];
          for (const face of projected.triangles) {
            if (part === 'tip' ? face.part !== 'tip' : !face.part.startsWith('bow')) continue;
            for (const weights of [[1 / 3, 1 / 3, 1 / 3], [.6, .2, .2], [.2, .6, .2], [.2, .2, .6]]) {
              const p = [0, 1, 2].map(k => face.points.reduce((sum, vertex, i) => sum + vertex[k] * weights[i], 0));
              const x = p[0] / dpr, y = p[1] / dpr;
              if (x < 8 || x > rect.width - 8 || y < 42 || y > rect.height - 42) continue;
              const ix = Math.floor(p[0]), iy = Math.floor(p[1]);
              if (ix < 1 || ix >= width - 1 || iy < 1 || iy >= height - 1 || !Number.isFinite(depths[iy * width + ix]) || Math.abs(p[2] - depths[iy * width + ix]) > 2) continue;
              // Thin projected faces can cover the mathematical point but miss
              // the raster sample. Keep the endpoint inside visible material.
              let opaque = true;
              for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                  if (image.data[((iy + dy) * width + ix + dx) * 4 + 3] !== 255) opaque = false;
                }
              }
              if (!opaque) continue;
              const distance = Math.hypot(x - ideal[0], y - ideal[1]);
              if (distance < best) { best = distance; target = [x, y]; }
            }
          }
        }
        label.hidden = !target;
        group.setAttribute('visibility', target ? 'visible' : 'hidden');
        if (!target) return;
        const box = label.getBoundingClientRect(), frameBox = frameElement.getBoundingClientRect();
        const x = box.left + box.width / 2 - frameBox.left;
        const y = (part === 'tip' ? box.bottom + 3 : box.top - 3) - frameBox.top;
        line.setAttribute('d', `M${x} ${y} L${target[0]} ${target[1]}`);
        point.setAttribute('cx', target[0]); point.setAttribute('cy', target[1]);
        visibleParts.push(part); describedBy.push(label.id);
      });
      root.dataset.tipParts = visibleParts.join(',');
      tipNote.textContent = text.tipNote + (active && visibleParts.length < 2 ? ' ' + text.clippedNote : '');
      canvas.setAttribute('aria-describedby', describedBy.join(' '));
    }
    function draw(time) {
      frame = 0;
      if (disposed) return;
      const rect = canvas.getBoundingClientRect();
      if (!canvas.isConnected || document.hidden || rect.width < 1 || rect.height < 1 || win.getComputedStyle(canvas).visibility === 'hidden') {
        stopPlayback(false);
        return;
      }
      advancePlayback(time);
      const dpr = Math.min(2, Math.max(1, win.devicePixelRatio || 1));
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height || !image) {
        canvas.width = width; canvas.height = height;
        image = context.createImageData(width, height);
        depths = new Float32Array(width * height);
      }
      const projected = projectMesh(mesh, state.quaternion, width, height, state.zoom);
      rasterize(projected.triangles, width, height, image.data, depths);
      rasterEdges(projected.edges, width, height, image.data, depths, dpr);
      context.putImageData(image, 0, 0);
      context.save();
      context.scale(dpr, dpr);
      const boxes = [];
      const style = win.getComputedStyle(root);
      const textColour = style.getPropertyValue('--text').trim() || '#17343d';
      const surface = style.getPropertyValue('--surface').trim() || '#ffffff';
      projected.markers.forEach(marker => {
        if (marker.normal[2] < 0.04) return;
        const p = marker.point;
        const index = Math.floor(p[1]) * width + Math.floor(p[0]);
        if (p[2] < depths[index] - 0.8) return;
        const x = p[0] / dpr, y = p[1] / dpr;
        const candidates = [[x, y - 28], [x + 27, y], [x - 27, y], [x, y + 28]];
        const location = candidates.find(([cx, cy]) => cx > 12 && cx < rect.width - 12 && cy > 12 && cy < rect.height - 12 &&
          boxes.every(b => Math.hypot(cx - b[0], cy - b[1]) > 25));
        if (!location) return;
        boxes.push(location);
        const [cx, cy] = location;
        const selected = marker.position === 3;
        context.strokeStyle = selected ? '#d87516' : textColour;
        context.lineWidth = selected ? 1.7 : 1;
        context.beginPath(); context.moveTo(x, y); context.lineTo(cx, cy); context.stroke();
        context.fillStyle = surface;
        context.beginPath(); context.arc(cx, cy, 10, 0, 2 * PI); context.fill(); context.stroke();
        context.fillStyle = selected ? (style.getPropertyValue('--warn').trim() || '#993d16') : textColour;
        context.font = (selected ? '700 ' : '') + '13px system-ui,sans-serif';
        context.textAlign = 'center'; context.textBaseline = 'middle';
        context.fillText(String(marker.position), cx, cy + 0.5);
      });
      context.restore();
      describeTip(projected, rect, width, height, dpr);
      canvas.dataset.rendered = 'true';
      if (playing) schedule();
    }
    function sphere(event) {
      const rect = canvas.getBoundingClientRect();
      const radius = Math.min(rect.width, rect.height) * 0.55;
      const x = (event.clientX - rect.left - rect.width / 2) / radius;
      const y = (rect.top + rect.height / 2 - event.clientY) / radius;
      const squared = x * x + y * y;
      return squared <= 1 ? [x, y, Math.sqrt(1 - squared)] : unit([x, y, 0]);
    }
    listen(canvas, 'pointerdown', event => {
      if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
      stopPlayback();
      event.preventDefault();
      canvas.focus({preventScroll: true});
      canvas.setPointerCapture(event.pointerId);
      drag = {id: event.pointerId, point: sphere(event), quaternion: [...state.quaternion]};
      canvas.classList.add('is-dragging');
    });
    listen(canvas, 'pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      event.preventDefault();
      const next = sphere(event);
      const axis = cross(drag.point, next);
      let delta = [...axis, 1 + Math.max(-1, Math.min(1, dot(drag.point, next)))];
      if (Math.hypot(...delta) < EPS) {
        const perpendicular = Math.abs(drag.point[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        delta = axisAngle(unit(cross(drag.point, perpendicular)), PI);
      }
      state.quaternion = unit(multiply(unit(delta), drag.quaternion));
      setView('custom');
      changed();
    });
    const endDrag = event => {
      if (!drag || event.pointerId !== drag.id) return;
      drag = null;
      canvas.classList.remove('is-dragging');
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      status.textContent = text.changed;
    };
    listen(canvas, 'pointerup', endDrag);
    listen(canvas, 'pointercancel', endDrag);
    listen(canvas, 'lostpointercapture', endDrag);
    function preset(name, resetZoom = false) {
      if (!Object.hasOwn(PRESETS, name)) return;
      stopPlayback();
      state.quaternion = [...PRESETS[name]];
      if (resetZoom) { state.zoom = 1; syncZoom(); }
      setView(name);
      status.textContent = resetZoom ? text.reset : text[name];
      changed();
    }
    listen(canvas, 'keydown', event => {
      stopPlayback();
      const turns = {ArrowLeft: [[0, 1, 0], -1], ArrowRight: [[0, 1, 0], 1],
        ArrowUp: [[1, 0, 0], -1], ArrowDown: [[1, 0, 0], 1]};
      if (event.key === 'Home') { event.preventDefault(); preset('initial', true); return; }
      if (!turns[event.key]) return;
      event.preventDefault();
      const [axis, sign] = turns[event.key];
      state.quaternion = unit(multiply(axisAngle(axis, sign * 10 * DEG), state.quaternion));
      setView('custom');
      status.textContent = text.changed;
      changed();
    });
    listen(playButton, 'click', () => {
      if (playing) { stopPlayback(false); return; }
      if (motionPreference.matches || document.hidden || drag) return;
      if (!cycle) cycle = {quaternion: [...state.quaternion], view: canvas.dataset.view, elapsed: 0};
      playing = true;
      lastTime = null;
      syncPlayback();
      schedule();
    });
    listen(resetButton, 'click', () => preset('initial', true));
    for (const input of [viewSelect, zoomInput]) {
      for (const type of ['pointerdown', 'keydown', 'focus']) listen(input, type, () => stopPlayback());
    }
    listen(viewSelect, 'change', () => preset(viewSelect.value));
    listen(zoomInput, 'input', () => {
      stopPlayback();
      state.zoom = Math.max(1, Math.min(3, Number(zoomInput.value) / 100));
      syncZoom();
      status.textContent = text.zoomGroup + ' ' + Math.round(state.zoom * 100) + '%';
      changed();
    });
    const resize = new win.ResizeObserver(schedule);
    resize.observe(canvas);
    const theme = new win.MutationObserver(schedule);
    theme.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']});
    function pauseInteraction() {
      if (disposed) return;
      stopPlayback(false);
      if (drag) endDrag({pointerId: drag.id});
    }
    listen(win, 'resize', schedule);
    listen(win, 'blur', pauseInteraction);
    listen(document, 'visibilitychange', () => {
      if (document.hidden) pauseInteraction();
      else schedule();
    });
    listen(motionPreference, 'change', () => stopPlayback());
    syncPlayback();
    schedule();
    return {
      getState,
      pause: pauseInteraction,
      dispose() {
        if (disposed) return;
        stopPlayback();
        disposed = true;
        if (frame) win.cancelAnimationFrame(frame);
        resize.disconnect(); theme.disconnect();
        listeners.forEach(remove => remove());
        if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
        drag = null;
        root.remove();
      }
    };
  }

  global.Day134KeyViewer = Object.freeze({mount, insertionView});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {createMesh, bowOutline, rotate, multiply, axisAngle, cameraQuaternion,
      normaliseState, projectMesh, projectInsertion, rasterize, presets: PRESETS, alphas: ALPHAS,
      insertionBounds: INSERTION_BOUNDS};
  }
})(globalThis);
