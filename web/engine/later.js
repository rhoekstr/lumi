// Things that happen a moment from now, by the game's own clock, so they wait while the page is hidden
let queue = [];
export const later = (seconds, act) => queue.push({ left: seconds, act });
export const forget = () => (queue = []);
export function runLater(dt) {
  const due = queue.filter(q => (q.left -= dt) <= 0);
  queue = queue.filter(q => q.left > 0);
  for (const q of due) q.act();
}
