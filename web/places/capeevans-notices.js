// The slips of paper on the notice board at Cape Evans. The ones with a round pin are true, with sources in
// docs/places/capeevans.md. The taped ones are made up.
const tree = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M60 68V12M60 54Q76 52 88 44M60 54Q44 52 32 44M60 40Q74 38 82 31M60 40Q46 38 38 31M60 27Q69 25 75 19M60 27Q51 25 45 19M52 64h16M88 44l8-5M32 44l-8-5M82 31l7-5M38 31l-7-5M60 10v-6M76 48v-6M44 48v-6M71 35v-6M49 35v-6"/></svg>`;
const slats = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M36 18L60 7L84 18ZM40 18V48H80V18M40 24H52M68 24H80M40 30H52M68 30H80M40 36H52M68 36H80M40 42H52M68 42H80M46 48V66M74 48V66M60 22V36M56 22q4-4 8 0V35q4 5-4 9q-8-4-4-9Z"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'Midwinter!',
    html: `${tree}<p>Tonight the sun is as low as it gets. Tomorrow it starts back. For us that is Christmas, in June.</p>`
  },
  {
    look: 'letter',
    true: 1,
    title: 'How to make a tree',
    html: '<p>One ski stick. Some split bamboo. Feathers, for leaves. Add candles, and a present for everyone.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Out today',
    html: '<p>The <em>South Polar Times</em>. There is one copy. Nobody has signed their pieces, so everyone is guessing.</p>'
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>Half a pudding, behind the books. Nobody has claimed it. Nobody has left it alone, either.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Football on the sea',
    html: '<p>It is frozen. The goalposts are bamboo poles.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Talk after supper',
    html: '<p>Three nights a week, somebody explains something. So far: penguins, ice and Japan.</p>'
  },
  {
    look: 'letter',
    true: 1,
    when: 'bertram',
    title: 'Please say hello to Bertram',
    html: `${slats}<p>Bertram is a thermometer. He lives up the hill, in a white box with slats.</p>`
  },
  {
    look: 'scrap',
    title: 'About the tree',
    html: '<p>It does not need watering. Thank you to whoever tried.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'What the dogs are called',
    html: '<p>Stareek means Old Man. Petichka means Little Bird. Tresor means Treasure. Or so the list says.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'A hill that sings',
    html: '<p>On Midwinter Day one of us walked up a slope of snow, and it played eight notes, going down.</p>'
  },
  {
    look: 'scrap',
    title: 'Choir practice',
    html: '<p>Tonight. The dogs already know the tune.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Still the best party',
    html: '<p>People still spend the winter in Antarctica, and Midwinter is still the feast. In 2026 one station had handmade presents, a long dinner and karaoke.</p>'
  }
];
