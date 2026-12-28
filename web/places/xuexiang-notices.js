// The slips of paper on Xuexiang's notice board. The ones with a round pin are true, with sources in docs/places/xuexiang.md.
// The taped ones are made up.
const bucket = `<svg viewBox="0 0 150 66" aria-hidden="true"><path d="M8 14h40l-6 46H14Z"/><path d="M8 14c0-6 40-6 40 0s-40 6-40 0M8 14C6-2 50-2 48 14"/><path d="M60 38h22M75 32l7 6-7 6"/><path d="M98 60h44l-7-46h-30Z"/><path d="M105 14c0-5 30-5 30 0s-30 5-30 0"/><path d="M116 60V44h8v16M120 42c-5-6 0-8 0-13 5 5 5 8 0 13"/></svg>`;
const mitten = `<svg viewBox="0 0 60 64" aria-hidden="true"><path d="M43 45C50 27 46 7 31 6S13 19 15 32c-2-6-11-9-12-3-1 7 6 14 13 18Z"/><path d="M45 46l-29 2 1 12 27-2Z"/><path d="M20 24h20M19 32h22"/></svg>`;

export default [
  {
    look: 'poster red',
    title: 'Snow meeting',
    html: '<p>Tonight, around the stove</p><ol><li>Where to put it</li><li>Where to put the rest of it</li><li>Dumplings</li></ol>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'How to make an ice lantern',
    html: `${bucket}<p>Fill a bucket with water. Leave it out until the sides freeze but the middle does not. Ease out the ice, pour away the water, and stand a candle in the hollow.</p><p>Farmers and fishermen along the Songhua River made them. The ice keeps the wind off the flame.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'Snow mushrooms',
    html: '<p>That is the name for the fat round caps on stumps and posts. The snow is sticky, the wind is light, and about 2.6 meters falls in a year.</p>'
  },
  { look: 'scrap', title: 'Found', html: `${mitten}<p>One mitten. Right hand. Nobody here has lost one.</p>` },
  {
    look: 'letter',
    title: 'To my neighbor',
    html: '<p>The snow from your roof is on my side of the fence again. You may collect it at any time.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The main street was a railway station',
    html: '<p>This was a logging village, and the little railway served the forest farm. Commercial logging of the natural forest stopped in 2014. The first guesthouses were called “loggers’ homes”.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'How to eat a frozen pear',
    html: '<p>It is meant to be black. Leave it in cold water until it is soft. Then bite a small hole and drink the juice.</p>'
  },
  {
    look: 'typed',
    title: 'Someone to pull a sled',
    html: '<p>The child can walk. The child has been asked.</p>',
    strips: 'Ask at the stall'
  },
  {
    look: 'typed',
    true: 1,
    when: 'fire',
    title: 'Why is there smoke?',
    html: '<p>Supper, and maybe bed. A <i>kang</i> is a wide brick or clay bed. Smoke from the cooking fire passes under it on the way out, and warms it.</p>'
  },
  {
    look: 'letter',
    title: 'To the deer',
    html: '<p>The corn by the door is for decoration. So was the corn before it.</p>'
  },
  {
    look: 'poster',
    true: 1,
    when: 'stall',
    title: 'Candied hawthorn',
    html: '<p>Red fruit on a bamboo stick, in a hard shell of sugar. A winter snack across the north of China, called <i>bingtanghulu</i>.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'About the name',
    html: '<p><i>Xuexiang</i> means “snow village”. The real name is Shuangfeng, “twin peaks”, a forest farm.</p>'
  },
  {
    look: 'scrap',
    title: 'Whoever counts the lanterns',
    html: '<p>I got 3,998. Please check the ones behind the shed.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Red lanterns',
    html: '<p>About 4,000 of them light the village in winter. Tap one and see what it does to the snow.</p>'
  }
];
