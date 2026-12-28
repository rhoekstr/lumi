// The slips of paper on the notice board at Naseby. The ones with a round pin are true, with sources in
// docs/places/naseby.md. The taped ones are made up.
const curling = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M36 40Q36 28 48 27H72Q84 28 84 40Q84 51 72 52H48Q36 51 36 40ZM36 39Q60 46 84 39M60 27V20Q60 15 66 15H78M8 56H112"/></svg>`;
const lamp = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M48 24H72L67 48H53ZM45 24L54 14H66L75 24M57 14V8H63V14M60 52V68M46 58H74M53 48Q40 40 42 24M67 48Q80 40 78 24"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    when: 'sweep',
    title: 'Sweep!',
    html: `${curling}<p>If a stone is slowing down, run ahead and sweep the ice. It will go farther.</p>`
  },
  {
    look: 'letter',
    true: 1,
    title: 'Music on the ice',
    html: '<p>In 1896 Ina Murphy, aged 11, wrote to the paper that we have dancing on the ice here, and music on moonlit nights.</p>'
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>One pompom, red. The hat is fine.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Coffee is up',
    html: '<p>Hot coffee, cheese and biscuits, between games.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'The smallest shop',
    html: '<p>Hold out your arms at the watchmaker’s and you can nearly touch both walls.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Just enough',
    html: `${lamp}<p>The lamplighter gives each lamp just enough kerosene to last till dawn.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'Mind your heads',
    html: '<p>In July 1908 the snow was so deep that people walked in trenches, and only their heads showed.</p>'
  },
  {
    look: 'scrap',
    title: 'To whoever swept my path',
    html: '<p>Thank you. Please stop. I am now in the next street.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Watch for Puaka',
    html: '<p>Kāi Tahu say that when this star sets in the evening, frost is due. It also reminds people that spring is coming.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The plain below',
    html: '<p>It is called Māniatoto. One possible meaning is that its red-brown sedge looks like a great red blanket.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Fancy goods, always on hand',
    html: '<p>In 1873 Louis Gay Tan, also named Looi Yi Tsaan, kept a general store here. The town was not always kind to its Chinese neighbors. He belongs in its story.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Scots, please',
    html: '<p>A child who watched the curling in 1908 wrote that players were supposed to speak broad Scots on the ice.</p>'
  },
  {
    look: 'scrap',
    title: 'The watchmaker’s clock is right',
    html: '<p>It is the rest of us who are late.</p>'
  }
];
