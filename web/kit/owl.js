// Birds that come to sit on something for a while, and a barred owl
import { oval, path } from '../engine/sheet.js';
import { clamp, ease, mix } from '../engine/stage.js';
import { puff } from '../engine/snowfield.js';
import { world } from '../engine/world.js';
import { Actor, live } from './people.js';

// It glides in, sits for a while, and goes on. A little snow flies up where it lands. The rest stays as it was, or the top
// of a roof would show a hole when it leaves.
//   on    what it sits on, and `at` where that is: across the stage, and how high over the thing's foot. If that can move,
//         keep `at` up to date from `layout`
//   sits, flies   (sheet, time) draw it, facing right, on a sheet 150 wide and 110 high
//   tone          how light it is, if not as dark as the other figures. 1 is as painted
export function lands(on, at, name, sits, flies, tone) {
  const s = live(name, 150, 110),
    dir = Math.random() < 0.5 ? 1 : -1,
    IN = 5,
    v = world.view,
    far = Math.max(900, dir > 0 ? at[0] - v.x + 60 : v.x + v.w + 60 - at[0]), // so that it comes from outside the view
    me = new Actor({ sheet: s, x: at[0] - dir * far, z: on.z + 14, k: 0.5, hitW: 30, hitH: 60, ...(tone && { tone }), flip: dir < 0 ? 1 : 0 }); // prettier-ignore
  let sat = 0,
    gone = 0,
    landed = false;
  const leave = () => {
    if (landed) sat = 99;
  };
  me.touch = me.onhit = leave;
  me.paint = t => {
    s.clear();
    landed && !gone ? sits(s, t) : flies(s, t);
  };
  return {
    step(t, dt) {
      if (!landed) {
        const q = ease(clamp(t / IN, 0, 1));
        me.x = at[0] - dir * far * (1 - q);
        me.up = at[1] + Math.sin(q * Math.PI) * -26 + 150 * (1 - q) ** 2;
        if (t < IN) return true;
        landed = true;
        puff(at[0], at[1], on.z + 20, 12, 40, 7);
        return true;
      }
      sat += dt;
      Object.assign(me, { x: at[0], up: at[1], z: on.z + 14 }); // what it sits on moves when the screen is turned
      if (sat < 6) return true;
      gone += dt;
      me.x = at[0] + dir * (40 * gone + 90 * gone * gone);
      me.up = at[1] + 26 * gone * gone;
      return gone < 4;
    },
    things: () => [me]
  };
}
// The colors of an owl: its body, its face, the rings around its eyes, the eyes, and its wings. One with pale eyes has dark middles in them
const BARRED = { body: '#c4b3a0', face: '#b7a693', ring: '#d8cbb8', eye: '#17110d', wing: ['#8d7c6c', '#9d8b7a'] };
export const owl = (on, at, look = BARRED) =>
  lands(on, at, 'owl', (s, t) => perched(s, t, look), (s, t) => gliding(s, t, look), look.tone); // prettier-ignore
function perched(s, t, { body, face, ring, eye, pupil }) {
  const x = 75,
    turn = Math.sin(t * 0.8) * 5;
  s.fill(path(`M${x - 17} 62Q${x - 21} 98 ${x - 4} 108H${x + 5}Q${x + 21} 96 ${x + 17} 62Q${x} 50 ${x - 17} 62Z`), body, 0, 0, 0.2); // prettier-ignore
  for (let i = 0; i < 5; i++) s.ink(path(`M${x - 9 + i * 4.5} 72v28`), 2, 'rgba(70,50,36,.6)');
  s.fill(oval(x, 52, 18, 16), face, 2, 0, 0.3);
  for (const d of [-7, 7]) {
    s.fill(oval(x + d + turn, 53, 7.6, 8.4), ring, 3, 0, 0.1);
    s.wash(oval(x + d + turn, 53, pupil ? 4.4 : 3.1), eye);
    if (pupil) s.wash(oval(x + d + turn, 53, 2.1), pupil);
  }
  s.fill(path(`M${x - 2.4 + turn} 57h4.8l-2.4 7z`), '#d9a93f', 4);
}
function gliding(s, t, { body, face, eye, wing: [far, near] }) {
  const beat = Math.sin(t * 5) * (Math.sin(t * 0.9) > 0 ? 1 : 0.25),
    // long, broad and round at the tip, one to each side of the body. (x, y) is the middle of the tip
    wing = (x, y, z, c) => {
      const d = y < 60 ? -1 : 1;
      s.fill(path(`M58 62Q${x - 14} ${mix(62, y, 0.5)} ${x - 14} ${y - d * 6}Q${x - 10} ${y + d * 5} ${x + 4} ${y + d * 3}Q${x + 17} ${y - d * 2} ${x + 18} ${y - d * 12}Q${x + 22} ${mix(62, y, 0.4)} 92 62Z`), c, z, 0, 0.4); // prettier-ignore
      for (const q of [0.45, 0.68]) s.ink(path(`M${mix(58, x - 14, q)} ${mix(62, y, q)}L${mix(92, x + 18, q)} ${mix(62, y - d * 6, q)}`), 2.4, 'rgba(70,50,36,.45)'); // prettier-ignore
    };
  wing(62, 26 - beat * 12, 0, far);
  s.fill(path('M44 64Q70 50 100 58Q104 66 92 70Q68 78 44 68Z'), body, 1, 0, 0.2);
  s.fill(oval(102, 60, 12, 11), face, 2, 0, 0.3);
  s.wash(oval(107, 59, 2), eye);
  wing(52, 88 - beat * 12, 3, near);
}
