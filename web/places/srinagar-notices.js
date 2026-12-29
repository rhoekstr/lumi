// The slips of paper on the notice board in Srinagar. The ones with a round pin are true, with sources in
// docs/places/srinagar.md. The taped ones are made up.
const apple = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M37 38Q38 56 48 63Q56 67 60 63Q64 67 72 63Q82 56 83 38ZM40 38Q44 28 52 31Q58 22 66 29Q76 26 80 38M88 30Q88 16 100 14Q112 14 114 24ZM101 14Q101 8 106 5"/></svg>`;
const boat = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M8 46Q24 58 60 58T112 38Q96 50 60 50T8 46ZM42 50V24M78 50V24M34 26Q60 12 86 26ZM18 48V32M14 62h20M46 65h30M86 62h16"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'First snow!',
    html: `${apple}<p>If a friend hands you an apple today, look inside. If there is snow in it, you owe them a treat.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'Please clear the roof',
    html: '<p>Snow is heavy, and a houseboat is a boat. After a big fall, the family climbs up and shovels it off, and the boat rides higher.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Forty days',
    html: '<p>The coldest part of winter starts on December 21. Its name is <em>Chillai Kalan</em>, the big forty. After it come the small cold and the baby cold.</p>'
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>One paddle. Not an oar. We are particular about this.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Market at five',
    html: `${boat}<p>In the morning. Bring a boat. Turnips, radishes, carrots and greens, sold from one boat to the next.</p>`
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Tea is pink, and salty',
    html: '<p>It is called <em>noon chai</em>, and <em>noon</em> means salt. A pinch of baking soda turns it pink.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'There are tulips under this snow',
    html: '<p>Old roofs here were earth, laid on birch bark. In spring they bloomed.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'A stove to carry',
    html: '<p>A <em>kangri</em> is a clay bowl of embers in a wicker basket. People keep one under their long wool gown, the <em>pheran</em>. The sticker up here is shaped like one.</p>'
  },
  {
    look: 'scrap',
    title: 'Snowball rules',
    html: '<p>Never at anyone carrying tea. Everyone else was warned, on the slip about the apple.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'A garden that moves',
    html: '<p>Some of the vegetables here grow on rafts of woven weed and mud, out on the lake. If you do not like the view, move the garden.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'A word for tonight',
    html: '<p>The shine of the snow under the moon is called <em>sheen e gash</em>. Touch the moon to see more of it.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'It used to be deeper',
    html: '<p>In 1895 the old men said that snow once came up to a man’s shoulders. The old men of everywhere say this. Here somebody wrote it down.</p>'
  },
  {
    look: 'letter',
    true: 1,
    when: 'stores',
    title: 'Summer, on a string',
    html: '<p>Rounds of gourd are threaded into long garlands and hung on the front of the house to dry. In winter they go in the pot. Dried vegetables are called <em>houk seun</em>.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Harissa',
    html: '<p>Mutton and rice, cooked and stirred through the night over a wood fire. Come early. It does not last the morning.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Kahwa',
    html: '<p>Winter tea with saffron, cardamom, cinnamon and almonds. Hold the cup until your fingers come back.</p>'
  },
  {
    look: 'scrap',
    title: 'To the ducks',
    html: '<p>The turnips are for the market. We counted them.</p>'
  }
];
