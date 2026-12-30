// The slips of paper on the poster column in Québec City. The ones with a round pin are true, with sources in docs/places/quebec.md.
// The taped ones are made up.
const toboggan = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M10 46H92Q112 46 112 32Q112 22 102 22Q94 22 94 30M10 41H90M26 40Q24 22 38 20Q50 22 50 40M54 40Q52 22 66 20Q78 22 78 40M32 13a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M60 13a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M4 54h24M40 54h34M86 54h26"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    when: 'ride',
    title: 'Since 1884',
    html: `${toboggan}<p>People have been sliding down here since 1884. The slide wore out and closed in 1981. In 1992 it came back.</p>`
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One hat, at the bottom of the slide. Its owner is expected shortly.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'The lamps are lit',
    html: '<p>In September 1885, thirty-four electric lamps came on along this terrace, with power from a waterfall. A newspaper wrote that about 20,000 people clapped.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'A word for tonight',
    html: '<p><em>Poudrerie</em>. Snow that has already landed, until the wind picks it up and has another go.</p>'
  },
  {
    look: 'recipe',
    title: 'Hot chocolate, large',
    html: '<p>Hold it with both hands. Drink it before the toboggan, or after. Never during.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The road that melted',
    html: '<p>The river used to freeze solid here. People marked a road across it, raced horse sleighs on it, and sold drinks along the way.</p>'
  },
  {
    look: 'scrap',
    title: 'To whoever sat in front',
    html: '<p>When I said lean left, I meant the other left.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Older than “snowbank”',
    html: '<p>In Québec a snowbank is a <em>banc de neige</em>. That was written down in 1722. The English word took until 1779.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Two horsepower',
    html: '<p>From 1828 to 1842, some of the ferries here ran on horses. Two or three of them drove the boat.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'How deep is it?',
    html: '<p>On December 26, 1968, there were 91 centimeters of snow at the airport. On the same day in 2014 there was none.</p>'
  },
  {
    look: 'letter',
    title: 'From the snowman',
    html: '<p>I have watched the slide all evening. I will not be going.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Two old words',
    html: '<p><em>Toboggan</em> comes from an Algonquian language. Most likely <em>Québec</em> does too: a place where the river narrows.</p>'
  }
];
