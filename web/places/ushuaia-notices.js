// The slips of paper on the board in Ushuaia. The ones with a round pin are true, with sources in docs/places/ushuaia.md.
// The taped ones are made up.
const sun = `<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M6 36H114M46 36A14 14 0 0 1 74 36M60 14V6M42 20l-6 -6M78 20l6 -6M34 32l-9 -3M86 32l9 -3"/></svg>`;
const heron = `<svg viewBox="0 0 80 50" aria-hidden="true"><path d="M28 34Q22 18 38 12Q50 8 54 15L68 19L54 21Q54 34 40 37Q32 38 22 42ZM36 37V48M43 36V48M40 13Q30 18 24 26"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'It is July',
    html: `${sun}<p>This is the middle of winter. Nobody here finds that odd. The sun comes up just before ten, so take your time.</p>`
  },
  {
    look: 'poster',
    true: 1,
    title: 'Two words for tonight',
    html: '<p><em>Nevisca</em> is a light snowfall. <em>Nevada</em> is a proper one.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Culipatín',
    html: '<p>To sit on a small piece of plastic and go downhill. No further training is needed.</p>'
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One mitten, on the bench. It has been waving at people since Tuesday.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Moving house?',
    html: '<p>Here some people take the house. Old wooden ones have crossed the town by trailer or on sledges, and some slid along on logs.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'From Sweden, in pieces',
    html: '<p>The house with the red roof and the little tower is drawn from one that came here from Sweden as a kit. Much later it moved across town as well. It says it is staying now.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    when: 'submarino',
    title: 'Submarino',
    html: '<p>Heat the milk and pour it in a tall glass. Drop in a whole bar of chocolate, and watch it go down like a submarine. Try to wait.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Snow sculpture contest',
    html: '<p>In 2014 there was no snow for it. They carved wood instead.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'How much snow?',
    html: '<p>Winter of 1995: 3.70 meters fell.<br>Winter of 2026: the least since 1985.<br>Tonight there is more than most years.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Please keep off the bay',
    html: '<p>Neighbors used to skate on it. Now it belongs to the birds. The rink is around the corner.</p>'
  },
  {
    look: 'scrap',
    title: 'To whoever took the snowman’s hat',
    html: '<p>He would like you to know that he is not cold. It is the principle.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'The night heron',
    html: `${heron}<p>It starts work when you go home. Please do not ask it about fish.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'You cannot see it from here',
    html: '<p>The red and white lighthouse is out in the channel. People often take it for the one in the Jules Verne book. It is not.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'The 29th is for gnocchi',
    html: '<p>On the 29th of the month many families in Argentina eat <em>ñoquis</em>, with a little money under the plate for luck.</p>'
  },
  {
    look: 'scrap',
    title: 'About the bench',
    html: '<p>Best seat in town. Bring something to sit on.</p>'
  }
];
