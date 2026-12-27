// The slips of paper on the notice board in Bukchon. The ones with a round pin are true, with sources in
// docs/places/bukchon.md. The taped ones are made up.
const sled = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M10 34H58L54 30H6ZM10 34V40M52 34V40M6 41H56M66 34H114L110 30H62ZM66 34V40M108 34V40M62 41H112M58 33H66M22 29Q20 14 30 14Q40 14 38 29M30 13a5 5 0 1 0-.1 0M78 29Q76 14 86 14Q96 14 94 29M86 13a5 5 0 1 0-.1 0M38 22L46 40M94 22L102 40"/></svg>`;
const fruit = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M6 14Q50 4 114 18M40 10V22M76 11V26M40 22Q26 22 27 36Q29 48 40 48Q52 48 53 36Q54 22 40 22ZM76 26Q62 26 63 40Q65 52 76 52Q88 52 89 40Q90 26 76 26ZM34 22Q40 28 46 22M70 26Q76 32 82 26"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'Box for sale!',
    html: '<p>The groom’s friends carry a box of wedding gifts to the bride’s house and shout <em>ham saseyo</em>, buy a box. They are in no hurry to get there.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Why the squid?',
    html: '<p>Whoever carries the box may wear a dried squid for a mask. It is there to scare off bad spirits.</p>'
  },
  {
    look: 'scrap',
    title: 'About that squid',
    html: '<p>My cat has followed it home. Please bring back one of them.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Late snack',
    html: '<p><em>Chapssaltteok! Memilmuk!</em> That is sticky rice cake and buckwheat jelly, sold by voice in the winter dark.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Sled train',
    html: `${sled}<p>Line up the sleds, hold on, and somebody push. In town, some sleds had bumpers.</p>`
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Hot potatoes',
    html: '<p>Roasted sweet potatoes came to Korea’s winter streets around 1954, hot from a stove made out of an iron drum.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Mind your step',
    html: '<p>Coal that has burned out is crumbled over the ice, so that the neighbors stay on their feet.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Snow or medicine?',
    html: '<p>In 1418 one retired king sent another the first snow of the year, sealed up, and said it was medicine. Whoever is fooled owes a feast. He was found out, but his messenger got away.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Magpie food',
    html: `${fruit}<p>The last persimmons stay on the tree for the magpies. They even have a name, <em>kkachibap</em>.</p>`
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>The last sled of a train. The rest went on without it. It is having soup with us.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'One small word',
    html: '<p>In Korean, snow and eye are both <em>nun</em>. A snowman is <em>nunsaram</em>, a snow person.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Good news',
    html: '<p>If a magpie calls in the morning, someone you will be glad to see is on the way.</p>'
  }
];
