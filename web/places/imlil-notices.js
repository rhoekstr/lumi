// The slips of paper on the notice board in Imlil. The ones with a round pin are true, with sources in
// docs/places/imlil.md. The taped ones are made up.
const candle = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M52 62V34H68V62M40 62H80M60 34V28M60 28Q50 18 60 6Q70 18 60 28ZM68 40q4 4 0 10M36 20l-8-5M84 20l8-5M32 34h-9M88 34h9"/></svg>`;
const mule = `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M22 74V48Q20 34 36 34H70L84 18L82 4L90 14L94 3L96 17L108 30Q108 36 100 35L92 32L84 46V74M34 74V56Q50 60 72 55V74M22 44Q14 52 16 64M40 34V50H62V34M47 34V50M55 34V50"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'Tonight',
    html: `${candle}<p>Light: candles. Entertainment: stories. In a village near here it was like that until about 2010.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'Balak!',
    html: `${mule}<p>If you hear someone call this behind you, step aside. A mule is coming through.</p>`
  },
  {
    look: 'letter',
    true: 1,
    title: 'Room for the night',
    html: '<p>A guest who slept in a house near here in the 1970s had neighbors downstairs: two cattle, a mule and some chickens.</p>'
  },
  {
    look: 'scrap',
    title: 'To whoever built the snowman',
    html: '<p>My mule stopped to say hello to him, and now she will not go home. Please come and explain.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Bread with a walnut',
    html: '<p>Flat bread, hot from the clay oven. One walnut, from the tree outside. Eat together.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'What a hood is for',
    html: '<p>The pointed hood of a wool <em>djellaba</em> keeps the snow off your head. When it is down, you can carry bread in it.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Find the date',
    html: '<p>One date is hidden in the porridge for the Amazigh New Year, in the middle of January. Whoever finds it has luck all year.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'An old story',
    html: '<p>A woman rode home with a millstone, and her donkey grew tired. So she took the stone on her own lap, to spare him, and rode on.</p>'
  },
  {
    look: 'scrap',
    title: 'Snowball rules',
    html: '<p>Not at the oven. Not at the mule. Not at anyone who is carrying bread.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Winter tea',
    html: '<p>No fresh mint? Use a little wormwood. It is bitter. Some people like that, and the others add sugar.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Two small words',
    html: '<p><em>Adfl</em> is snow. <em>Itri</em> is one star, and <em>itran</em> is a sky full of them.</p>'
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>Forty spots of light, round, last seen under the lantern. They were there until somebody put it out.</p>'
  }
];
