// The slips of paper on the notice board at Lonquimay. The ones with a round pin are true, with sources in
// docs/places/lonquimay.md. The taped ones are made up.
const pine = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M60 66V22M60 24Q40 30 24 20M60 24Q80 30 96 20M60 16Q42 20 30 11M60 16Q78 20 90 11M60 10Q50 12 42 5M60 10Q70 12 78 5M60 33Q44 40 32 32M60 33Q76 40 88 32M50 66H70"/></svg>`;
const string = `<svg viewBox="0 0 120 56" aria-hidden="true"><path d="M10 8Q60 50 110 8M22 18l-5 10M35 27l-3 11M49 32l0 11M63 33l2 11M77 30l4 10M90 23l6 9M102 14l6 8"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'Paint it bright',
    html: '<p>Where it snows this much, a bright house is easy to find.</p>'
  },
  {
    look: 'letter',
    true: 1,
    when: 'string',
    title: 'On a string',
    html: `${string}<p>Toast the <em>piñones</em> lightly, peel them and hang them on a thread. In Pewenche homes this is called <em>menque</em>.</p>`
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One left boot, by the third fence post. It is full of snow. I have not looked further.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Saved for winter',
    html: '<p>Piñones are gathered in autumn, toasted, dried in the sun and put away for the cold months.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'People of the pewen',
    html: `${pine}<p><em>Pewen</em> is the tree. <em>Che</em> is people. The Pewenche are named for it.</p>`
  },
  {
    look: 'scrap',
    title: 'To the fox',
    html: '<p>Those were my good gloves. Please return at least one.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Leave some',
    html: '<p>Leave some piñones on the ground, for the animals and for new trees.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Calling across the mountain',
    html: '<p>People here say that when they go gathering piñones they give a shout, and send it back to each other from different sides of the mountain.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Three ovals',
    html: '<p>The old streets of Lonquimay run in three ovals around the plaza, one inside the other.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'By horse, then',
    html: '<p>When snow closes the road, people in the country ride.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'The train',
    html: '<p>It reached us in 1951, through a tunnel more than four and a half kilometers long, and ran for thirty years.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The neighbors of the trees',
    html: '<p>At the end of the 1980s the families of Quinquén, near here, joined with conservation groups to win back their land and save the pewen. Cutting it was banned in 1990.</p>'
  },
  {
    look: 'scrap',
    title: 'For sale',
    html: '<p>One ladder, short. It was longer when I bought it.</p>'
  }
];
