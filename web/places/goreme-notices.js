// The slips of paper on the notice board in Göreme. The ones with a round pin are true, with sources in
// docs/places/goreme.md. The taped ones are made up.
const rock = `<svg viewBox="0 0 120 96" aria-hidden="true"><path d="M8 92Q26 66 30 34Q33 12 42 10Q51 12 53 34Q56 66 72 92ZM58 74Q70 52 74 28Q77 6 86 4Q95 6 97 28Q100 62 114 92H72M34 92V76a7 7 0 0 1 14 0V92M36 56v-6a5 5 0 0 1 10 0v6ZM80 62v-6a5 5 0 0 1 10 0v6ZM80 30h3M86 30h3M92 30h2M81 37h3M87 37h3"/></svg>`;
const bird = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M20 58Q22 30 46 26Q54 12 68 18Q76 22 76 32Q92 40 104 60Q84 58 72 60Q44 66 20 58ZM76 26l7 3l-7 3M66 25v1M44 38Q62 40 72 54"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'A house in the rock',
    html: `${rock}<p>The stone here is soft when it is cut, and it hardens in the air. That is why people could carve a house.</p>`
  },
  {
    look: 'letter',
    true: 1,
    title: 'By lamplight',
    html: '<p>A grandmother here remembered cooking and sewing by an oil lamp, deep inside her family’s cave house.</p>'
  },
  {
    look: 'scrap',
    title: 'To the snowman by the wall',
    html: '<p>That hat belongs to my husband. He says it looks better on you. We are discussing this.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Doors for pigeons',
    html: `${bird}<p>Those small holes high in the rock are their front doors. Farmers painted the stone around them white to draw the birds in, and used their droppings on the fields.</p>`
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Bread for the whole winter',
    html: '<p>In autumn, neighbors baked flat bread together, enough to last each house through the winter.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Where the lamp goes',
    html: '<p>Many old houses near here have a little stone shelf just for it, about as high as your chin. It is called a <em>lambalık</em>.</p>'
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One donkey, outside my door, looking in. I think it is yours.</p>'
  },
  {
    look: 'poster',
    true: 1,
    when: 'roof',
    title: 'Please roll your roof',
    html: '<p>A flat roof of earth has to be pressed hard, or the rain comes through. That is what the heavy round stone up there is for.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Clay jars',
    html: '<p>They come from Avanos, not far from here, where potters use red clay from the river. They have done so for a very long time.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Winter fruit',
    html: '<p>A cellar in the rock stays much the same all year. Apples, pears and grapes kept fairly fresh in it all winter.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'How to say snowman',
    html: '<p><em>Kardan adam.</em> It means “man of snow”.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Winter sweets',
    html: '<p><em>Köftür</em>: boil grape juice thick with flour and starch. Pour it on a tray, cut it in slices, and dry them in the sun. Walnuts if you like.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'To wake up winter bread',
    html: '<p>It is thin, dry, and keeps for months. Before supper, wet it a little, wrap it in a cloth, and wait. It goes soft again.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Many hands',
    html: '<p>Rolling the winter’s bread takes at least five or six people. So the neighbors come, and next time you go to theirs. The word for it is <em>imece</em>.</p>'
  },
  {
    look: 'scrap',
    title: 'Firewood race, Saturday',
    html: '<p>From the well to the arch and back. The donkey has won three years running and will be starting last.</p>'
  }
];
