// The slips of paper on the notice board in Namche Bazaar. The ones with a round pin are true, with sources in
// docs/places/namche.md. The taped ones are made up.
const horns = `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M44 34Q18 34 12 10Q26 24 48 22M76 34Q102 34 108 10Q94 24 72 22M44 26Q60 16 76 26L72 56Q60 70 48 56ZM52 40h1M67 40h1M54 57h2M64 57h2M44 34L30 40L43 43M76 34L90 40L77 43"/></svg>`;
const bird = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M24 40Q36 22 62 28Q76 14 86 18Q92 22 98 26L90 28Q86 46 66 50Q44 54 24 40L6 34L10 46L26 44M84 18Q86 8 92 6M88 19Q93 11 99 10M56 51V62H50M66 50V62H60M12 64H108"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'Saturday is market day',
    html: '<p>Bring a basket. Bring a friend with a bigger basket.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'That is probably not a yak',
    html: `${horns}<p>It may well be a <em>zopkyok</em>. One of its parents was a yak, and the other was a cow. It knows which.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'About the snow',
    html: '<p>In late December the ground here is bare in most years. This is not most years.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'A small word',
    html: '<p><em>Kha</em> is snow in Sherpa. A short word, so you can say it before it lands on you.</p>'
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>One red roof. Last seen before the snow. If you find it, please leave it where it is.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Sherpa',
    html: '<p>It is a people and a language. It is not a job.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Who else is digging',
    html: `${bird}<p>The <em>danphe</em> is Nepal’s national bird. It shines like a beetle, and in winter it digs through the snow for its supper.</p>`
  },
  {
    look: 'scrap',
    title: 'Snowball rules',
    html: '<p>Not over the wall. There are four hundred roofs down there, and one of them is my aunt’s.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Upstairs, downstairs',
    html: '<p>The old houses keep firewood and potatoes on the ground floor and people on the floor above. In winter this is the right way round.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Look at the pines',
    html: '<p>The hills above the village were almost bare in 1983. Then people looked after the forest, and waited.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    when: 'welcome',
    title: 'At any door',
    html: '<p><em>Nangla phewa</em> means “please come in.” You are letting the cold in.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Riki kur',
    html: '<p>Grate the potatoes finely, fry them as one big pancake, and eat it with butter and a sharp, creamy sauce. It used to be cooked on a hot stone.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'A pot for winter',
    html: '<p><em>Phalgi</em> is a Sherpa winter stew: maize dried in the sun, white beans, radish, potatoes and meat. Summer, saved up.</p>'
  },
  {
    look: 'scrap',
    title: 'To the owner of the dog',
    html: '<p>He was asleep on that spot first. The snowman can move.</p>'
  }
];
