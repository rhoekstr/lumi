// The slips of paper on the notice board in Semonkong. The ones with a round pin are true, with sources in
// docs/places/semonkong.md. The taped ones are made up.
const stars = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M8 60H40V44L56 30L72 44V60H112M50 60V49H62V60M20 30v-9M16 26h9M44 14v-9M40 10h9M78 22v-9M74 18h9M100 34v-9M96 30h9M96 8v-5M94 6h5"/></svg>`;
const pony = `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M20 74V48Q16 34 32 34H72Q84 26 90 12L94 6L98 13L112 28Q111 36 103 34L94 30Q92 44 82 52V74M32 74V56Q52 60 72 55V74M20 42Q10 52 14 68M88 16Q76 22 70 34"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'Lights out at ten',
    html: `${stars}<p>The power company has long switched off the whole town at ten each night. The stars stay on.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'Midwinter',
    html: '<p>It is July. This is not a mistake.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Night school',
    html: '<p>Herders come in from the hills after work to learn to read and write. The room is full by eight. Some walk two hours to get here, and then two hours home.</p>'
  },
  {
    look: 'scrap',
    title: 'To whoever built the snowman',
    html: '<p>The pony has eaten his nose. The pony is not sorry. A new nose is under the pot, still warm.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'About the pony',
    html: `${pony}<p>A Basotho pony stands no taller than 147 centimeters. It does not wish to discuss it.</p>`
  },
  {
    look: 'letter',
    true: 1,
    title: 'Where there is smoke',
    html: '<p>Semonkong means “place of smoke.” The smoke is spray from the waterfall outside town, which drops 192 meters in one go.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Horse races',
    html: '<p>Last Saturday of the month, all winter, unless there has been heavy snow. The jockey is usually the owner.</p>'
  },
  {
    look: 'scrap',
    title: 'Snowball rules',
    html: '<p>Not at the pot. Not at the lamp. The pony has asked to be left out of it.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Two words for tonight',
    html: '<p><em>Lehloa</em> is snow. <em>Naleli</em> is one star. For all of them, say <em>linaleli</em>, and take your time.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'How often it snows',
    html: '<p>Three or four times in a normal winter. It is seldom this deep, so do not waste it.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Before you go home',
    html: '<p><em>Robala hantle.</em> It means “sleep well.”</p>'
  },
  {
    look: 'recipe',
    true: 1,
    when: 'pot',
    title: 'Bread from a pot',
    html: '<p>Bread here can be of wheat, maize or sorghum. One study found ten kinds, and every one of them can be steamed. Keep the lid on. Well, nearly.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Khotso, Pula, Nala',
    html: '<p>Peace, rain, plenty. It is the motto of Lesotho, and not a bad thing to wish anyone.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Fields on the wall',
    html: '<p>Women comb patterns into fresh plaster on their houses, and color them with earth. It is called <em>litema</em>. The word also means ploughed land.</p>'
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One switch. We do not know what it is for. Please stop pressing it during supper.</p>'
  }
];
