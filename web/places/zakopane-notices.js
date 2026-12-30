// The slips of paper on the hut above Zakopane. The ones with a round pin are true, with sources in docs/places/zakopane.md.
// The taped ones are made up.
const bells = `<svg viewBox="0 0 120 50" aria-hidden="true"><path d="M8 10Q60 40 112 10M8 16Q60 46 112 16"/><path d="M22 22a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M42 30a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M64 30a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M84 22a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M29 24v5M49 32v5M71 32v5M91 24v5"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'Bells, by law',
    html: `${bells}<p>On a Polish road a sleigh must have bells or rattles. The same short list of rules forbids overloading the animal.</p>`
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>One torch. You will know it when you see it. It is the one that went out.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: '168 days',
    html: '<p>That is how long it took to build the railway up this hill. It opened on December 20, 1938.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'A word for tonight',
    html: '<p><em>Kulig</em>. A sleigh party. Long ago, nobles rode out like this in carnival time. One ride could last more than ten days.</p>'
  },
  {
    look: 'recipe',
    title: 'Soup, after the ride',
    html: '<p>The bowl is for your hands. The spoon is for later, when you can feel them.</p>'
  },
  {
    look: 'letter',
    true: 1,
    when: 'knight',
    title: 'The one lying down',
    html: '<p>Look at Giewont for a while. Its outline is like a knight lying on his back. Old stories tell of knights asleep here, who will wake when Poland is in danger.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Eleven o’clock',
    html: '<p>The old log houses here were built to face south, and a little east. Think of it as eleven o’clock.</p>'
  },
  {
    look: 'scrap',
    title: 'From the left horse',
    html: '<p>The right horse tells everyone it is in the lead. We are side by side.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'To wash a house',
    html: '<p>Soap and water. In a village not far from here, the log walls are scrubbed at Easter. It keeps the wood pale.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Please do not feed the deer',
    html: '<p>In winter they sometimes walk right into town. They have a whole forest to eat, and it suits them better.</p>'
  },
  {
    look: 'letter',
    title: 'From the snowman',
    html: '<p>In Polish my name also means a foaming wave, and a fool. I am choosing the wave.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'One more place',
    html: '<p>On Christmas Eve many families in Poland lay one more place than they need. It is for a wanderer who might knock. Nobody should be alone that night.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Wait for the first star',
    html: '<p>Christmas Eve supper does not start until the first star is out. Children often get the job of watching for it.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'How deep is it?',
    html: '<p>On December 26, 1981, there were 47 centimeters of snow in the town. On the same day in 2015 there was none.</p>'
  }
];
