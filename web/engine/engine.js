// Lumi's engine: light, snow, paint and play. It knows nothing about any one place.
// A place is a module in places/ that describes itself; start() brings it to life.
import { world } from './world.js';
import { mood } from './draw.js';
import { SNOW, calm, cv, gl, mix, openStage, rnd } from './stage.js';
import { fire, surprises } from './surprises.js';
import { stepWater } from './water.js';
import { gather, mk, step } from './balls.js';
import { openFrame, render, view } from './frame.js';
import { openSnowfield, settle } from './snowfield.js';
import { openShaders } from './shaders.js';
import { Sheet, oval } from './sheet.js';
import { builtIn, catchUp, fresh, load, save, tidy } from './keep.js';
import { look, onCancel, onDown, onLeave, onMove, onUp, putDown } from './hands.js';
import { openKeys, stepHand } from './keys.js';
import { runLater } from './later.js';
import { bury, covering, touched } from './bury.js';

let raf = 0,
  tp = 0,
  slow = 0,
  cnt = 0,
  patience = 600, // frames of easy going before the picture gets sharper again
  sharpened = false, // whether the last change was for the sharper
  healT = 0,
  healTurn = 0,
  unsettled = 0; // seconds until the ground follows a change of shape
function tick(dt) {
  if (!world.still) {
    world.time += dt;
    if (bury(dt)) save(); // or the map would still say something stands here
  }
  world.seen = Date.now();
  if (unsettled > 0 && (unsettled -= dt) <= 0) {
    settle();
    tp = 0; // this frame is slow, but it says nothing about the device
  }
  world.scene.mood(mood, calm ? 0 : world.time, dt);
  surprises(dt);
  runLater(dt);
  stepHand(dt);
  stepWater(dt);
  if ((healT += dt) > 0.5) {
    healT = 0;
    look();
    if (covering() || ++healTurn % 4 === 0) world.things.forEach(t => t.heal()); // slower while somebody plays
  }
  const n = Math.ceil(dt / 0.012);
  for (let i = 0; i < n; i++) step(dt / n);
}
function sharpness(res) {
  world.res = Math.min(1, res);
  world.needView = true;
  cnt = 0;
}
function reshape() {
  const { x, w } = world.view;
  view();
  if (world.view.x !== x || world.view.w !== w) {
    unsettled = 0.2; // moving the ground takes a while, so wait for the last change
    gather();
  }
}
// Outlines are only needed for touch. One is worked out in each frame after the scene appears,
// so the first picture does not wait for them, and after the first second a touch does not either.
function outline() {
  for (const { sheet } of world.things) for (const s of [sheet, sheet.over]) if (s && !s.cov) return s.cover();
}
function loop(t) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - tp) / 1000 || 0.016);
  if (tp) {
    slow = mix(slow, t - tp, 0.05);
    cnt++;
    if (cnt > 80 && slow > 36 && !world.still && world.res > 0.5) {
      if (sharpened && cnt < 900) patience *= 2; // that was too sharp for this device, so try less often
      sharpened = false;
      sharpness(world.res * 0.82);
    } else if (cnt > patience && slow < 20 && world.res < 1) {
      sharpened = true;
      sharpness(world.res / 0.82);
    }
  }
  tp = t;
  if (world.needView) reshape();
  tick(dt);
  render();
  outline();
}
export function start(canvas, place, { still = false } = {}) {
  world.scene = place;
  world.still = still;
  openStage(canvas);
  openFrame();
  openSnowfield();
  openShaders();
  {
    const s = (api.splat = new Sheet(80, 80, { ss: 1 }));
    s.fill(oval(40, 40, 20, 18), SNOW, 0, 0, 0.3);
    for (let i = 0; i < 26; i++) {
      const a = rnd(7),
        d = rnd(14, 34),
        r = rnd(1.5, 7) * (1.2 - d / 40);
      s.fill(oval(40 + Math.cos(a) * d, 40 + Math.sin(a) * d, r), SNOW, 0, 0, 0.3);
    }
  }
  place.build();
  world.things = place.things;
  world.lamps = place.lamps;
  world.blocks = world.things.filter(t => t.block);
  view();
  settle();
  (!still && load()) || fresh();
  gather();
  openKeys(); // before the pointer, so that the hand lets go first
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onCancel);
  // No click after a touch: a panel that just opened would get it, and shut again
  cv.addEventListener('touchend', e => e.cancelable && e.preventDefault(), { passive: false });
  cv.addEventListener('pointerleave', onLeave);
  addEventListener('resize', () => (world.needView = true));
  addEventListener('pagehide', putDown); // which saves
  // The Back button can bring this page back as it was left. Something newer may have been built here since
  addEventListener('pageshow', e => {
    if (!e.persisted || still) return;
    load() || catchUp();
    gather();
  });
  cv.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    putDown();
  });
  cv.addEventListener('webglcontextrestored', () => {
    // start again in the same place, with what was built there
    const here = new URL(location);
    here.searchParams.set('place', place.id);
    location.replace(here);
  });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    tp = 0;
    if (document.hidden) return;
    catchUp();
    raf = requestAnimationFrame(loop);
  });
  raf = requestAnimationFrame(loop);
}

// What the page, the tests, the picture tools (this one and the studio site's) and speed checks use
export const api = {
  blend: [0.3, 0.08],
  builtIn,
  tidy,
  fire,
  mk,
  gl: () => gl,
  view: () => world.view,
  scene: () => world.scene,
  things: () => world.things,
  lamps: () => world.lamps,
  balls: () => world.balls,
  candles: () => world.candles,
  fresh: () => {
    putDown();
    touched();
    fresh();
    save();
  },
  frame: dt => {
    if (world.needView) reshape();
    tick(dt);
    render();
  }
};
