// Playing with the keyboard. The arrow keys move a hand, and the space bar presses and lets go, like one more finger.
import { clamp, cv, mix } from './stage.js';
import { onCancel, onDown, onLeave, onMove, onUp } from './hands.js';
import { world } from './world.js';
import { api } from './engine.js';

const WAYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] },
  SLOW = 110, // how far the hand goes in a second, in points on the screen, as it sets off
  STEADY = 520, // and after a moment
  FAST = 1150, // with Shift, quick enough to lift a ball or throw it
  EDGE = 14;
const held = new Set(); // the arrow keys that are down
let ring, // what shows where the hand is
  x,
  y, // from the corner of the picture, in points
  pace = 0, // from 0 to 1, how far it has got from slow to steady
  fast = false,
  pressed = false,
  byPointer = false; // whether a mouse or a finger was the last thing used

// The hand as the pointer events that hands.js knows
const hand = (pointerType, speed) => {
  const { left, top } = cv.getBoundingClientRect();
  return { pointerId: 'keys', pointerType, speed, clientX: left + x, clientY: top + y };
};
function put(toX, toY, speed = [0, 0]) {
  x = clamp(toX, EDGE, cv.clientWidth - EDGE);
  y = clamp(toY, EDGE, cv.clientHeight - EDGE);
  ring.style.transform = `translate(${x}px, ${y}px)`;
  onMove(hand('mouse', speed)); // so that what it rests on lights up, as it does under a mouse
}
function show() {
  if (ring.classList.contains('on')) return;
  ring.classList.add('on');
  put(x ?? cv.clientWidth / 2, y ?? cv.clientHeight * 0.84); // on open snow nearly everywhere, and above a phone's buttons
  api.onhand && api.onhand();
}
function letGo(event) {
  if (!pressed) return;
  pressed = false;
  ring.classList.remove('down');
  event(hand('keys'));
}
function hide() {
  if (!ring.classList.contains('on')) return; // the mouse is playing, and still rests where it is
  letGo(onCancel);
  onLeave(); // or what it rested on would stay lit
  held.clear();
  ring.classList.remove('on');
}

const shortcut = e => e.ctrlKey || e.metaKey || e.altKey;
function onKey(e) {
  fast = e.shiftKey;
  if (shortcut(e)) return held.clear(); // a Mac may not say when a key is let go beside Cmd
  if (e.key === 'Escape') return letGo(onCancel); // put it down where it is
  if (!WAYS[e.key] && e.key !== ' ') return;
  e.preventDefault(); // or the page would scroll
  if (e.repeat) return;
  show();
  if (WAYS[e.key]) held.add(e.key);
  else if (!pressed) {
    pressed = true;
    ring.classList.add('down');
    onDown(hand('keys'));
  }
}
function offKey(e) {
  fast = e.shiftKey;
  held.delete(e.key);
  if (e.key === ' ') letGo(onUp);
}

export function stepHand(dt) {
  let across = 0,
    down = 0;
  for (const key of held) {
    across += WAYS[key][0];
    down += WAYS[key][1];
  }
  if (!across && !down) return void (pace = 0);
  pace = Math.min(1, pace + dt * 1.6);
  const far = ((fast ? FAST : mix(SLOW, STEADY, pace)) * dt) / Math.hypot(across, down),
    // The speed it reports, in the scene. None without Shift, so that it never lifts or throws by mistake, however
    // slow the device. With Shift at least 1000, as a throw takes 700 and a very wide window would fall short
    quick = fast ? Math.max(1000, (FAST * world.view.w) / cv.clientWidth) / Math.hypot(across, down) : 0;
  put(x + across * far, y + down * far, [across * quick, down * quick]);
}

export function openKeys() {
  ring = document.createElement('i');
  ring.id = 'hand';
  cv.after(ring);
  cv.tabIndex = 0;
  cv.setAttribute('role', 'application'); // so that a screen reader leaves these keys to the scene
  addEventListener('resize', () => ring.classList.contains('on') && put(x, y)); // a smaller window could leave it outside
  cv.addEventListener('keydown', onKey);
  cv.addEventListener('keyup', offKey);
  cv.addEventListener('blur', hide);
  // A mouse or a finger can bring the focus here too, and needs no hand.
  // Only the keys that play or move the focus say who is playing: Escape and shortcuts are for anyone
  addEventListener('pointerdown', () => (byPointer = true), true);
  addEventListener(
    'keydown',
    e => {
      if ((WAYS[e.key] || ['Tab', 'Enter', ' '].includes(e.key)) && !shortcut(e)) byPointer = false;
    },
    true
  );
  cv.addEventListener('focus', () => byPointer || show());
  // Whoever goes back to the mouse sees no hand, and the next arrow key starts from where the mouse let go
  cv.addEventListener('pointerdown', hide);
  cv.addEventListener('pointerup', e => ring.classList.contains('on') || ([x, y] = [e.offsetX, e.offsetY]));
}
