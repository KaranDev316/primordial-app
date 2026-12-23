// node --test tests/story.test.js
const test = require('node:test'),
  assert = require('node:assert'),
  vm = require('node:vm'),
  fs = require('node:fs'),
  path = require('node:path');
const E = require('../Primordial/Web/js/engine.js');
const web = path.join(__dirname, '../Primordial/Web'),
  read = (f) => fs.readFileSync(path.join(web, f), 'utf8'),
  img = 'assets/images/';
const { CAST, PICS, MOTION, CHAPTERS, TWISTS, STILL_HERE } = vm.runInNewContext(
    read('js/chapters.js') + ';({CAST,PICS,MOTION,CHAPTERS,TWISTS,STILL_HERE})',
  ),
  { MODELS } = vm.runInNewContext(
    `const THREE = new Proxy(class {}, { get: () => class { set() { return this; } } });
     ${read('js/life.js').match(/const CASTING = \{[\s\S]*?\n {2}\};/)[0]}
     ({ MODELS: Object.keys(CASTING) })`,
  ),
  words = (s) => s.split(/\s+/).length,
  KINDS = ['gene', 'broke', 'virus', 'close', 'got', 'calm', 'shelter', 'event'];

test('eight chapters in the order of the simulation, each with a complete story', () => {
  assert.deepEqual(
    [...CHAPTERS].map((c) => c.key),
    E.CH.map((c) => c.key),
  );
  for (const c of CHAPTERS) {
    for (const f of ['sub', 'rumor', 'link', 'verdict', 'truth'])
      assert.ok(c[f] && words(c[f]) <= 25, `${c.key}: ${f}`);
    assert.ok(c.lines.length >= 3, c.key);
    assert.ok(c.cast.length >= 3 && c.cast.every((k) => MODELS.includes(k)), c.key + ' cast');
    // Everyone who speaks is somebody, and no line is too long for a speech bubble.
    for (const [who, line] of [...c.lines, c.next]) {
      assert.ok(CAST[who], `${c.key}: who is ${who}?`);
      assert.ok(line && words(line) <= 25, `${c.key}: "${line}" is longer than 25 words`);
      assert.ok(!['six', 'gulp', 'bot'].includes(who), `${who} never speaks in the story`);
    }
  }
});

test('gossip during the simulation: three short lines for every occasion, none used twice', () => {
  const all = [];
  for (const c of CHAPTERS) {
    assert.deepEqual(Object.keys(c.chat).sort(), [...KINDS].sort(), c.key);
    for (const k of KINDS) {
      assert.equal(c.chat[k].length, 3, `${c.key}: ${k}`);
      for (const l of c.chat[k]) assert.ok(words(l) <= 9, `"${l}" is longer than 9 words`);
      all.push(...c.chat[k]);
    }
  }
  assert.equal(new Set(all).size, 8 * 24);
  assert.deepEqual(Object.keys(TWISTS).sort(), Object.keys(E.EVENTS).sort());
  for (const l of Object.values(TWISTS)) assert.ok(words(l) <= 14, l);
  assert.ok(STILL_HERE.line && STILL_HERE.text);
});

test('everyone in the cast has a face: a portrait, or a 3D model to take one from', () => {
  for (const [k, c] of Object.entries(CAST)) {
    assert.ok(c.name && c.about && /^#[0-9a-f]{6}$/.test(c.color), k);
    assert.ok(PICS[c.face] || MODELS.includes(c.model), k + ' has no face');
    if (c.model) assert.ok(MODELS.includes(c.model), `${k}: no 3D model called ${c.model}`);
  }
});

// width and height from the file itself
function size(b) {
  assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP');
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  const n = b.readUInt32LE(21);
  return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1];
}
test('every picture in chapters.js exists, is small enough, has alt text and is saved for offline play', () => {
  const { CORE, EXTRA } = vm.runInNewContext(read('sw.js') + ';({CORE,EXTRA})', {
      self: { addEventListener() {} },
    }),
    known = new RegExp(
      '^(cast_[a-z]+|ch[1-8]_(world|open|gossip|danger|win|loss|next)|map|daily|first_day|you_[1-4]' +
        `|event_(${Object.keys(E.EVENTS).join('|')})|gene_(${Object.keys(E.GENES).join('|')})_[ab])$`,
    );
  for (const [n, alt] of Object.entries(PICS)) {
    const f = `${img}${n}.webp`;
    assert.match(n, known, 'the game never asks for a picture called ' + n);
    assert.ok(fs.existsSync(path.join(web, f)), f + ' does not exist');
    assert.ok(EXTRA.includes(f), f + ' is missing from EXTRA in sw.js');
    assert.ok(alt.length > 30 && !/["<>]/.test(alt), n + ' needs alt text');
    const b = fs.readFileSync(path.join(web, f)),
      [w, h] = size(b),
      kb = b.length / 1024;
    if (n.startsWith('cast_')) {
      assert.deepEqual([w, h], [256, 256], n);
      assert.ok(kb <= 30, `${n}: ${kb.toFixed(0)} KB`);
    } else {
      assert.ok(Math.abs(w / h - 16 / 9) < 0.01 && w >= 640 && w <= 1280, `${n}: ${w} by ${h}`);
      assert.ok(kb <= (n.endsWith('_world') ? 180 : 120), `${n}: ${kb.toFixed(0)} KB`);
    }
  }
  assert.ok(CORE.includes('js/chapters.js'), 'the game cannot start without the story file');
});

test('every moving picture has a still version, whole rows of frames, a small file and a place in the offline list', () => {
  const { EXTRA } = vm.runInNewContext(read('sw.js') + ';({EXTRA})', {
    self: { addEventListener() {} },
  });
  let total = 0;
  for (const [n, how] of Object.entries(MOTION)) {
    const f = `assets/motion/${n}.webp`;
    assert.ok(PICS[n], n + ' moves, but has no still picture');
    assert.match(how, /^(once|sway|loop)$/, n);
    if (n.endsWith('_world')) assert.equal(how, 'loop', n);
    const b = fs.readFileSync(path.join(web, f)),
      [w, h] = size(b),
      cell = n.startsWith('cast_') ? w / 5 : (w / 5) * (9 / 16),
      kb = b.length / 1024;
    total += kb;
    assert.ok(Number.isInteger(w / 5) && Math.abs(h / cell - Math.round(h / cell)) < 0.01, f);
    assert.ok(w <= 4096 && h <= 4096, f + ' is too big for some phones');
    assert.ok(kb <= (n.startsWith('cast_') ? 120 : 640), `${f}: ${kb.toFixed(0)} KB`);
    assert.ok(
      EXTRA.indexOf(f) > EXTRA.indexOf(`assets/images/${n}.webp`),
      f + ' comes after its still',
    );
  }
  assert.ok(total < 10 * 1024, `all moving pictures: ${(total / 1024).toFixed(1)} MB`);
});

test('moving pictures: never in Calm mode, and they end where they should', () => {
  const src = read('js/motion.js'),
    at = vm.runInNewContext(src.match(/function at\([\s\S]*?\n {2}\}/)[0] + ';at', {
      FPS: 10,
      Math,
    });
  for (const n of [15, 20, 30])
    for (const how of ['once', 'sway', 'loop'])
      for (let s = 0; s < 60; s += 0.07) {
        const f = at(how, n, s);
        assert.ok(f >= 0 && f <= (how === 'loop' ? n : n - 1), `${how}: frame ${f} of ${n}`);
      }
  assert.equal(at('once', 30, 0), 0);
  assert.ok(Math.abs(at('once', 30, 2.9) - 29) < 1e-9);
  assert.equal(at('sway', 30, 0), 0);
  // nothing is loaded before the settings say so
  assert.match(src, /let on = false/);
  assert.match(read('js/ui.js'), /MOVE\.calm\(D\.set\.calm\)/);
});

test('pictures are saved for offline play a few at a time, in order', async () => {
  const on = {},
    order = [];
  let now = 0,
    most = 0;
  const files = vm.runInNewContext(read('sw.js') + ';FILES', {
    self: { addEventListener: (k, f) => (on[k] = f) },
    caches: {
      open: async () => ({
        match: async () => undefined,
        add: async (f) => {
          order.push(f);
          most = Math.max(most, ++now);
          await new Promise((ok) => setImmediate(ok));
          now--;
        },
      }),
    },
    setTimeout,
  });
  await new Promise((waitUntil) =>
    on.message({ data: 'fill', waitUntil: (p) => p.then(waitUntil) }),
  );
  assert.deepEqual(order, [...files]);
  assert.ok(most <= 6, most + ' downloads at once');
});

test('gossip has its own dice, so listening in never changes the simulation', () => {
  const ui = read('js/ui.js'),
    talk = ui.slice(ui.indexOf('function overhear('), ui.indexOf('function bubble('));
  assert.ok(talk.length > 300);
  assert.ok(!/Math\.random|S\.rng|\bS\.R\b/.test(talk));
  assert.match(ui, /chat = \{ R: ENG\.makeRng\(/);
});
