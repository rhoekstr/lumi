import { H, W, calm, clamp, cv, gl, groundY, scaleAt, zAt } from './stage.js';
import { world } from './world.js';
import { Bb, Lc, Lp, draw, flick, light, maskTex, mood, quad, tex, tri, use } from './draw.js';
import { GRID, NB, NL, progs } from './shaders.js';
import { acts } from './surprises.js';
import { flare } from './did.js';
import { LR, Rad, SLOTS, above, foot, freeSlot, ptr, sy, tower, seat } from './balls.js';
import { NX, NZ, h, hTex, surf } from './snowfield.js';
import { api } from './engine.js';
import { drawWater } from './water.js';
import { STAYS } from './bury.js';

/* ---------- Frame ---------- */
let fb = {},
  fw = 0,
  fh = 0,
  half = true,
  bitBuf,
  bitVao,
  vao,
  shFb,
  shSoft,
  cssK = 1;
function target(w, h2, kind) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  kind === 'hdr' && half
    ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h2, 0, gl.RGBA, gl.HALF_FLOAT, null)
    : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [a, b] of [
    [gl.TEXTURE_MIN_FILTER, kind === 'mip' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
  ])
    gl.texParameteri(gl.TEXTURE_2D, a, b);
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, f, w, h: h2 };
}
export function view() {
  world.needView = false;
  const r = cv.getBoundingClientRect(),
    cw = Math.max(1, r.width),
    ch = Math.max(1, r.height),
    as = cw / ch;
  let w = H * as,
    hh = H;
  if (w > W) w = W;
  if (w < 860) w = 860;
  hh = w / as;
  const ext = w < 1000 ? 110 : 40;
  world.view = { x: clamp((world.scene?.focus ?? 960) - w / 2, 0, W - w), y: H + ext - hh, w, h: hh };
  const dpr = Math.min(devicePixelRatio || 1, 2),
    k = Math.min(dpr, Math.sqrt(1.5e6 / (cw * ch))) * world.res;
  cssK = k;
  const nw = Math.max(2, Math.round(cw * k)),
    nh = Math.max(2, Math.round(ch * k));
  if (nw !== fw || nh !== fh) {
    fw = cv.width = nw;
    fh = cv.height = nh;
    for (const f of Object.values(fb)) {
      gl.deleteTexture(f.t);
      gl.deleteFramebuffer(f.f);
    }
    gl.activeTexture(gl.TEXTURE0);
    const q = a => [Math.max(1, (fw / a) | 0), Math.max(1, (fh / a) | 0)];
    fb = {
      scene: target(fw, fh, 'hdr'),
      b1: target(...q(4), 'hdr'),
      b2: target(...q(4), 'hdr'),
      b3: target(...q(16), 'hdr'),
      b4: target(...q(16), 'hdr'),
      tone: target(fw, fh, 'mip'),
      j1: target(...q(4), 'hdr'),
      j2: target(...q(4), 'hdr'),
      paint: target(fw, fh),
      thick: target(fw, fh)
    };
    // strokes write their color and their thickness together
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.paint.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, fb.thick.t, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  }
  world.scene.layout && world.scene.layout(world.view);
}
const bind = f => {
  gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null);
  gl.viewport(0, 0, f ? f.w : fw, f ? f.h : fh);
};
const full = (name, f, t, set) => {
  bind(f);
  const u = use(name);
  tex(t);
  gl.uniform4f(u.uR, world.view.x, world.view.y + world.view.h, world.view.w, -world.view.h);
  gl.uniform4f(u.uQ, 0, 0, 0, 0);
  set && set(u);
  tri();
};
function points(list, map) {
  if (!list.length) return;
  const d = new Float32Array(list.length * 8);
  list.forEach((p, i) => d.set(map(p), i * 8));
  gl.bindVertexArray(bitVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, bitBuf);
  gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
  const u = use('bit');
  gl.uniform1f(u.uPx, fh / world.view.h);
  gl.drawArrays(gl.POINTS, 0, list.length);
  gl.bindVertexArray(vao);
}
function flakes(n, seed, size, sp, z, al, wind) {
  const u = use('flake');
  gl.uniform4f(u.uF, seed, size, sp, z);
  gl.uniform4f(u.uK, al, wind, 0, 0);
  gl.uniform1f(u.uPx, fh / world.view.h);
  gl.drawArrays(gl.POINTS, 0, (n * Math.min(1, world.view.w / W + 0.15)) | 0);
}
// Repaints the picture in overlapping strokes: broad ones first, then finer ones only where there is detail.
// Each row: size, how blurred the color it picks up is, how much detail it needs, seed.
const STROKES = [
  [4.2, 3.3, 0, 1],
  [2.1, 2.1, 0.022, 7],
  [1.1, 0.9, 0.026, 13]
];
function brush(size) {
  const u = use('stroke');
  tex([fb.tone.t, fb.j1.t]);
  gl.uniform2f(u.uD, fw, fh);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  for (const [k, blur, detail, seed] of STROKES) {
    const across = Math.ceil(fw / (k * size)) + 2,
      down = Math.ceil(fh / (k * size)) + 2;
    gl.uniform4f(u.uL, k * size, blur, detail, seed);
    gl.uniform1i(u.uC, across);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, across * down);
  }
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.BLEND);
}
function shadows(list) {
  bind(shFb);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const u = use('shadow');
  for (let i = 0; i < world.nCast; i++) {
    const [lx, ly, lz, r] = world.lights[i].p;
    gl.colorMask(i === 0, i === 1, i === 2, i === 3);
    gl.uniform4f(u.uL, lx, Math.max(ly, 14), lz, 0);
    for (const t of list) {
      if (
        t.shadow === false ||
        !t.sheet ||
        Math.abs(t.z - lz) < 5 ||
        Math.abs(t.z - lz) > r * 3.4 ||
        Math.abs(t.x - lx) > r * 3.6
      )
        continue;
      const px = t.flip ? 1 - t.px : t.px;
      for (const [s, m] of t.sheet.over
        ? [
            [t.sheet, null],
            [t.sheet.over, t.mask]
          ]
        : [[t.sheet, null]]) {
        gl.activeTexture(gl.TEXTURE0);
        s.up();
        gl.useProgram(progs.shadow.p);
        gl.bindTexture(gl.TEXTURE_2D, s.t[0]);
        if (m) maskTex(m);
        gl.uniform1f(u.uMk, m ? 1 : 0);
        gl.uniform1f(u.uFx, t.flip ? -1 : 1);
        gl.uniform4f(u.uR, t.x, t.y, s.w * t.k, s.h * t.k);
        gl.uniform4f(u.uQ, px, t.py, t.rot || 0, 0);
        gl.uniform1f(u.uZc, t.z);
        tri();
      }
    }
  }
  gl.colorMask(true, true, true, true);
  gl.disable(gl.BLEND);
  full('soften', shSoft, [shFb.t], u => gl.uniform2f(u.uD, 1 / shFb.w, 0));
  full('soften', shFb, [shSoft.t], u => gl.uniform2f(u.uD, 0, 1 / shFb.h));
}
export function render() {
  // only a place with water needs this one. It is made here because making one stops whatever is being drawn into
  if (world.scene.water) fb.copy ||= target(Math.max(1, fw >> 1), Math.max(1, fh >> 1), 'hdr');
  world.frame++;
  world.lights = [];
  for (const l of world.lamps) l.light();
  for (const c of world.candles) {
    const g = (c.glow || 0) * flick(c.x, 0.1),
      k = scaleAt(c.z);
    light(c.x, c.y + 30 * k, c.z, (150 + 60 * g) * k, [1.7 * g, 0.66 * g, 0.13 * g], -1, 1);
  }
  for (const a of acts) a.lights && a.lights(light);
  world.scene.lights(light, world.time, flick);
  flare(world.lights);
  // The four strongest that cast a shadow come first. If there are too many lights, the faintest are left out
  world.lights.sort((a, b) => b.w - a.w);
  const casting = world.lights.filter(l => l.cast).slice(0, 4);
  world.lights = [...casting, ...world.lights.filter(l => !casting.includes(l))].slice(0, NL);
  world.nCast = casting.length;
  world.lights.forEach((l, i) => {
    Lp.set(l.p, i * 4);
    Lc.set(l.c, i * 4);
  });
  world.casters = world.balls.filter(b => !b.lan).slice(-NB);
  world.casters.forEach((b, i) => Bb.set([b.x, b.y, b.z, Rad(b)], i * 4));
  if (world.hDirty) {
    world.hDirty = false;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, hTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, NX, NZ, 0, gl.RED, gl.FLOAT, h);
  }
  gl.bindVertexArray(vao);
  const list = world.things.concat(...acts.map(a => (a.things ? a.things() : [])));
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, null);
  shadows(list);
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, shFb.t);
  bind(fb.scene);
  gl.disable(gl.BLEND);
  quad('sky', world.view.x, world.view.y, world.view.w, world.view.h, u => {
    gl.uniform1f(u.uAu, mood.aurora);
    gl.uniform3fv(u.uS0, mood.s0);
    gl.uniform3fv(u.uS1, mood.s1);
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  world.scene.backdrop();
  gl.disable(gl.BLEND);
  {
    const u = use('ground');
    gl.uniform2f(u.uZr, -905, zAt(world.view.y + world.view.h) + 170);
    gl.drawElements(gl.TRIANGLES, GRID[0] * GRID[1] * 6, gl.UNSIGNED_INT, 0);
  }
  gl.enable(gl.BLEND);
  const items = list.map(t => ({ z: t.z, draw: () => t.draw() }));
  if (world.scene.water) items.push({ z: world.scene.water.z, draw: () => drawWater(fb.scene, fb.copy) });
  for (const l of world.lamps) items.push({ z: l.z + 0.5, draw: () => l.t.draw() });
  for (const s of world.splats)
    items.push({
      z: s.z,
      draw: () =>
        draw(api.splat, s.x, s.y, {
          px: 0.5,
          py: 0.5,
          k: s.r / 30,
          rot: s.a,
          z: s.z,
          al: clamp((45 - s.t) / 12, 0, 1),
          fog: 0
        })
    });
  for (const c of world.candles)
    items.push({
      z: c.z,
      draw: () =>
        draw(world.scene.parts.candle, c.x, groundY(c.z) - c.y + 4, {
          z: c.z,
          em: 5 * flick(c.x, 0.15),
          fog: 0,
          clip: 1,
          k: 0.6 * scaleAt(c.z)
        })
    });
  for (const b of world.balls)
    items.push({
      // one flying out over the water is in front of all of it
      z:
        Math.max(b.z, world.scene.water ? world.scene.water.z + 0.2 : -Infinity) +
        (b === world.held && b.y > surf(b.x, b.z) + Rad(b) ? 3 : 0),
      draw: () => one(b)
    });
  for (const b of world.balls)
    if (b.on && !above(b) && b !== world.held) {
      const t = tower(b);
      items.push({ z: b.z + 0.4, draw: () => dress(t) });
    }
  if (world.held && world.held.r && world.held.r < 34 && !world.held.lan)
    for (const c of world.candles) {
      const s = freeSlot(c),
        k = scaleAt(c.z);
      if (s >= 0 && Math.hypot(world.held.x - c.x, (world.held.z - c.z) * 0.6) < 170) {
        const [dx, dy, dz] = seat(c, SLOTS[s]);
        items.push({
          z: c.z + 90,
          draw: () =>
            draw(world.scene.parts.ghost, c.x + dx, groundY(c.z + dz) - c.y - dy, {
              py: 0.5,
              z: c.z,
              fog: 0,
              k: (k * LR) / 19,
              al: 0.5 + 0.3 * Math.sin(world.time * 5)
            })
        });
      }
    }
  items.sort((a, b) => a.z - b.z).forEach(i => i.draw());
  gl.disable(gl.BLEND);
  const bl = (a, b, dx, dy, th) =>
    full('blur', b, [a.t], u => {
      gl.uniform2f(u.uD, dx, dy);
      gl.uniform1f(u.uTh, th);
    });
  bl(fb.scene, fb.b1, 1.6 / fb.b1.w, 0, 0.34);
  bl(fb.b1, fb.b2, 0, 1.6 / fb.b1.h, 0);
  bl(fb.b2, fb.b3, 1.4 / fb.b3.w, 0, 0);
  bl(fb.b3, fb.b4, 0, 1.4 / fb.b3.h, 0);
  full('tone', fb.tone, [fb.scene.t, fb.b2.t, fb.b4.t]);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, fb.tone.t);
  gl.generateMipmap(gl.TEXTURE_2D);
  full('flow', fb.j1, [fb.tone.t], u => gl.uniform2f(u.uD, 4 / fw, 4 / fh));
  bl(fb.j1, fb.j2, 1.2 / fb.j1.w, 0, 0);
  bl(fb.j2, fb.j1, 0, 1.2 / fb.j1.h, 0);
  const S = Math.max(3, 6 * cssK * (world.view.w < 1000 ? 0.8 : 1) * Math.min(1, fw / cssK / 1100 + 0.35));
  full('soft', fb.paint, [fb.tone.t]);
  brush(S);
  full('varnish', null, [fb.tone.t, fb.paint.t, fb.thick.t], u => {
    gl.uniform2f(u.uD, fw, fh);
    gl.uniform1f(u.uS, (S / 7) * 2.2);
    gl.uniform2f(u.uMix, ...api.blend);
  });
  gl.enable(gl.BLEND);
  // it falls thicker while it covers things
  const thick = calm ? 1 : 1.25 + 0.75 * clamp((world.quiet - STAYS) / 40, 0, 1);
  flakes(420 * thick, 3, 3, calm ? 16 : 78, -420, 0.55, calm ? 0 : 9);
  // flakes, the wisps from a light put out, and embers
  points(world.bits, p => [p.x, groundY(p.z) - p.y, p.s, p.z, ...(p.hot ? [4, 1.1, 0.2] : [0.95, 0.97, 1]), (1 - p.t / p.l) * (p.up && !p.hot ? 0.35 : 0.9)]); // prettier-ignore
  if (!calm) {
    flakes(300 * thick, 11, 4.4, 125, -60, 0.7, 14);
    flakes(90 * thick, 23, 8, 200, 260, 0.42, 26);
    flakes(12, 31, 26, 290, 400, 0.1, 40);
  }
}
function one(b) {
  const i = world.casters.indexOf(b),
    R0 = Rad(b),
    R = R0 * 1.08,
    u = use('ball'),
    y = sy(b);
  gl.uniform4f(u.uR, b.x - R, y - R, R * 2, R * 2);
  gl.uniform4f(u.uQ, 0, 0, 0, 0);
  gl.uniform4f(u.uC, b.x, b.y, b.z, R0);
  gl.uniform4f(
    u.uP,
    0,
    (b.lan ? 0.26 : 0) + (world.warm && world.warm.ball === b ? 0.85 : 0),
    b.seed,
    b.on && !foot(b).low ? 1 : 0
  );
  gl.uniformMatrix3fv(u.uRo, false, b.m);
  gl.uniform1i(u.uI, i < 0 ? 99 : i);
  tri();
}
function dress(t) {
  // a stack becomes a snowman
  const p = world.scene.parts,
    hd = t[t.length - 1],
    bd = t[t.length - 2],
    hr = Rad(hd),
    br = Rad(bd),
    hy = sy(hd),
    by = sy(bd);
  hd.dress = Math.min(1, (hd.dress || 0) + 1 / 40);
  hd.wob = Math.max(0, (hd.wob || 0) - 0.012);
  const q = hd.dress,
    pop = q < 1 ? 1 + Math.sin(q * Math.PI) * 0.25 : 1,
    k = (hr / 60) * pop,
    X = hd.x,
    wb = Math.sin(world.time * 16) * hd.wob * 0.16;
  const lx = clamp((ptr.x - X) / 500, -1, 1) * hr * 0.16,
    ly = clamp((ptr.y - hy) / 500, -1, 1) * hr * 0.1,
    z = hd.z + hr * 1.1,
    wave = (calm ? 0 : 1) * Math.sin(world.time * 7) * 0.35 * Math.max(0, 1 - Math.abs((world.time % 19) - 1.2)) + wb,
    D = (s, x, y, o) => draw(s, x, y, { fog: 0, sz: hd.z, z, clip: t[0].low ? 1 : 0, ...o }); // what is under the snow is hidden
  D(p.arm, bd.x - br * 0.82, by - br * 0.25, {
    px: 1,
    py: 0.8,
    z: bd.z + br * 0.4,
    k: (br / 62) * q,
    rot: 0.1 + wave * 0.4
  });
  D(p.arm, bd.x + br * 0.82, by - br * 0.25, {
    px: 1,
    py: 0.8,
    z: bd.z + br * 0.4,
    k: (br / 62) * q,
    flip: 1,
    rot: -0.15 - wave
  });
  if (t.length > 2) D(p.buttons, bd.x + lx * 0.6, by, { py: 0.5, k: (br / 60) * pop });
  D(p.scarf, (X + bd.x) / 2, hy + hr * 0.78, { py: 0.28, k: k * 1.02 });
  D(p.face, X + lx, hy + ly, { py: 0.5, k, rot: wb });
  D(p.nose, X + lx * 1.5, hy + ly * 1.4 + hr * 0.06, { px: 0.1, py: 0.5, k, rot: 0.08 + ly * 0.01 });
  D(p.hats[hd.hat], X, hy - hr * 0.62, { py: 0.82, k, rot: -0.07 + wb });
}
// The ground is a grid of squares, two triangles each. Neighbors share their corners, so each corner is worked out once.
function groundSquares() {
  const [across, down] = GRID,
    corners = new Uint32Array(across * down * 6);
  let n = 0;
  for (let j = 0; j < down; j++)
    for (let i = 0; i < across; i++) {
      const a = j * (across + 1) + i,
        b = a + across + 1;
      corners.set([a, a + 1, b, a + 1, b + 1, b], n);
      n += 6;
    }
  return corners;
}
export function openFrame() {
  half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  vao = gl.createVertexArray();
  bitVao = gl.createVertexArray();
  bitBuf = gl.createBuffer();
  gl.bindVertexArray(bitVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, bitBuf);
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
  }
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, groundSquares(), gl.STATIC_DRAW);
  gl.activeTexture(gl.TEXTURE4);
  shFb = target(1024, 512);
  shSoft = target(1024, 512);
}
