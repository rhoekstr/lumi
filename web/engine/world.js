import { H, W } from './stage.js';

// Everything that changes while you play and that more than one part of the engine needs
export const world = {
  scene: null, // the place you are in
  view: { x: 0, y: 0, w: W, h: H }, // the part of the stage that is on screen
  needView: true, // the window changed size, or the sharpness did
  res: 1, // sharpness: lowered when the device is slow
  time: 0, // seconds of play
  quiet: 0, // seconds since anybody touched the scene
  seen: Date.now(), // when the last frame was, by the clock on the wall
  still: false, // hold the clock for pictures: no surprises, no drifting
  things: [],
  lamps: [],
  blocks: [],
  lights: [],
  casters: [],
  nCast: 0,
  frame: 0,
  hDirty: true,
  bits: [],
  splats: [],
  balls: [],
  candles: [],
  held: null,
  tray: null,
  warm: null // what a tap or a drag would reach right now
};
