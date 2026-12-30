// The slips of paper on the barn's board in Wengen. The ones with a round pin are true, with sources in docs/places/wengen.md.
// The taped ones are made up.
const train = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M8 44L112 26M14 40V20Q14 15 19 14L98 1Q104 1 104 6V24M24 34V24L36 22V32ZM44 30V20L56 18V28ZM64 27V17L76 15V25ZM84 23V13L95 11V21M10 50l4 -5 6 4 4 -5 6 4 4 -5 6 4 4 -5 6 4 4 -5 6 4 4 -5 6 4 4 -5 6 4 4 -5 6 4 4 -5 6 4 4 -5 6 4"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'No road comes here',
    html: `${train}<p>People, parcels and skis all come up by cog train. A toothed wheel under the train climbs a toothed rail.</p>`
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>One ski. It left without me, and was doing very well when I last saw it.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Music in the forest',
    html: '<p>December 25, five o’clock. An outdoor service, with music and something warm to drink.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'How deep is it?',
    html: '<p>Somebody has measured the snow here since October 1946. On December 27, 2026, the answer was nothing at all.</p>'
  },
  {
    look: 'letter',
    title: 'From the barn',
    html: '<p>I am not a chalet. I have no balcony, and I am fine with that.</p>'
  },
  {
    look: 'typed',
    true: 1,
    when: 'mailbox',
    title: 'Yellow, please',
    html: '<p>Swiss mailboxes were once green or red. From 1939 they all had to be yellow.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'A word for tonight',
    html: '<p>In the Bernese Oberland, “to snow” is not <em>schneien</em>. It is <em>schniie</em>.</p>'
  },
  {
    look: 'scrap',
    title: 'To whoever goes first',
    html: '<p>You have the front torch, so we are all following you. Please know the way.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The fences up there',
    html: '<p>They hold the snow on the mountain, so that it does not start to slide. Work on them began in 1979.</p>'
  },
  {
    look: 'poster',
    title: 'Sledge for sale',
    html: '<p>Goes down very well. Does not go up at all.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'An old name',
    html: '<p>The village was first written down in 1268. Nobody is quite sure what its name means.</p>'
  },
  {
    look: 'letter',
    title: 'Dear moon',
    html: '<p>A little to the left, please. The mountain is trying to sleep.</p>'
  }
];
