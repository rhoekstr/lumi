// The slips of paper on the board in Ilulissat. The ones with a round pin are true, with sources in docs/places/ilulissat.md.
// The taped ones are made up.
const ice = `<svg viewBox="0 0 120 50" aria-hidden="true"><path d="M4 34H116M20 34L30 20L44 16L56 34M52 34L64 8L72 4L80 18L92 22L102 34M10 34l5 -6l7 6"/><path d="M26 39h20M60 41h34M40 45h26"/></svg>`;
const star = `<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M30 0V6M30 6L34 18L45 12L39 23L52 28L39 30L43 42L32 34L25 45L24 33L12 35L21 27L11 18L24 19Z"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'How many?',
    html: `${ice}<p><em>Iluliaq</em> is one iceberg. <em>Ilulissat</em> is more than one, and it is the name of this town. Go on, count them.</p>`
  },
  {
    look: 'scrap',
    title: 'Room to let',
    html: '<p>Sea view. Some ice. The view moves about, so it is never the same room twice.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Back on January 13',
    html: '<p>The sun has been away since November 26. Until then, please use the stars.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'First up, last down',
    html: `${star}<p>The paper star goes in the window on the first Sunday of Advent. On January 6 everything else is packed away, and the star shines one more night.</p>`
  },
  {
    look: 'recipe',
    title: 'Hot chocolate for a long night',
    html: '<p>Make enough for one. Someone will knock. Make enough for six.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'A tree from a broomstick',
    html: '<p>Hardly anything here grows tall enough for a Christmas tree, so they come by ship. People used to make their own: they drilled holes in a broomstick and filled them with green leaves.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Please do not pet the dogs',
    html: '<p>Sled dogs are at work. Do not feed them either. Yes, this means the puppies too.</p>'
  },
  {
    look: 'scrap',
    title: 'To the raven',
    html: '<p>We know it was you.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Before you paint',
    html: '<p>You may not paint your house any color you like. Ask for permission first. Long ago the color told you what a house was for, and yellow meant a hospital.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Snow here on December 26',
    html: '<p>1967: 110 cm.<br>1968: 5 cm.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Two words for tonight',
    html: '<p><em>Ulloriaq</em>, a star.<br><em>Aput</em>, snow on the ground.</p>'
  },
  {
    look: 'scrap',
    title: 'About the sled',
    html: '<p>It is resting. The dogs are at home, doing the same. Please whisper.</p>'
  },
  {
    look: 'poster',
    true: 1,
    when: 'mailbox',
    title: 'The big mailbox has moved',
    html: '<p>A red mailbox for Santa, as big as a shed, stood in this town until 2018. It is in Uummannaq now. Letters to anyone else go in the small one by the door.</p>'
  }
];
