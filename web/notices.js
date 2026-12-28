// The notice board, opened up: each place's slips of paper, pinned or taped to the planks.
// A place gives a list of { look, title, html }. `true` marks the ones that are facts. The eye sees that from the pin, and a screen reader says it.
// `strips` adds tear-off strips. `when` names something you can do here that brings the slip to the top (`engine/did.js`).
const slip = ({ look, title, html, strips, true: fact }) =>
  `<article class="slip ${look} ${fact ? 'pinned' : 'taped'}"><div class="sheet"><h3><span class="unseen">${fact ? 'True' : 'For fun'}: </span>${title}</h3>${html}</div>` +
  (strips ? `<div class="strips" aria-hidden="true">${`<span>${strips}</span>`.repeat(6)}</div>` : '') +
  '</article>';

export const board = notices =>
  '<p class="key">Round pins hold true things. Tape holds the rest.</p>' + notices.map(slip).join('');
