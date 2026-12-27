// The slips of paper on Woodstock's notice board. The ones with a round pin are true, with sources in docs/places/woodstock.md.
// The taped ones are made up.
const planks = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M6 8h108M6 52h108M10 8l22 44M32 8l22 44M54 8l22 44M76 8l22 44M32 8L10 52M54 8L32 52M76 8L54 52M98 8L76 52"/></svg>`;
const star = `<svg viewBox="-70 0 220 76" aria-hidden="true"><path d="M40 4l9 25h27L54 45l9 26-23-16-23 16 9-26L4 29h27Z"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'Not as old as it looks',
    html: `${planks}<p>This bridge was built in 1969, in the old way: crossed planks, held by about 1,400 oak pegs. A team of oxen drew it across the river.</p>`
  },
  {
    look: 'poster',
    title: 'Bridge toll',
    html: '<p>One snowball. Pay whoever is standing at the other end.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Why put snow on a bridge?',
    html: '<p>A roof keeps snow off a bridge, but a sleigh needs snow to slide on. So Vermont towns once paid someone to shovel it back in. It was called snowing the bridge.</p>'
  },
  {
    look: 'letter',
    title: 'From the owl',
    html: '<p>Dear neighbors,</p><p>Who?</p><p>Yours, from the roof</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The star on the hill',
    html: `${star}<p>It has 100 bulbs, and shines from November to March. It was rebuilt in steel in 2024.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'Whose land this is',
    html: '<p>This is the homeland of the Abenaki. In their language it is Ndakinna, which means our land. Abenaki people are still here.</p>'
  },
  {
    look: 'scrap',
    title: 'For sale',
    html: '<p>Sled. One careful owner. One hill.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Say it out loud',
    html: '<p>AWT-ah-KWEE-chee. That is the Ottauquechee, the river under the bridge. The name is a Native one, and its meaning is uncertain.</p>'
  },
  {
    look: 'poster',
    title: 'Snowmen’s meeting',
    html: '<p>Tonight, on the Green. Bring your own hat. We will not be moving indoors.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'What is missing here?',
    html: '<p>Look up. There are no wires. The village keeps its power lines under the ground.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'The first rope tow',
    html: '<p>In 1934, on a hill about two miles from here, the engine of a Model T began to pull skiers up on a rope. It was the first rope tow in the United States.</p>'
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One carrot. Slightly used. It may be somebody’s nose.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Is there always snow?',
    html: '<p>Often. Late in December there is some on the ground about four days in five. On Christmas Eve in 2026 there was none.</p>'
  }
];
