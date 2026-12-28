// The slips of paper on the cabin's board in Reine. The ones with a round pin are true, with sources in docs/places/reine.md.
// The taped ones are made up.
const cabin = `<svg viewBox="0 0 120 66" aria-hidden="true"><path d="M20 40V22L34 8H88L102 22V40ZM14 24L32 6H90L108 24M30 40V60M46 40V60M62 40V60M78 40V60M94 40V60M8 58Q18 54 28 58T48 58T68 58T88 58T112 58M50 40V26H62V40M74 25H88V34H74Z"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'What is a rorbu?',
    html: `${cabin}<p>A cabin for people who came to fish. One end stands on land and the other on poles in the sea, so a boat can come right up to it.</p>`
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One left mitten. It has been here longer than I have.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Back on January 3',
    html: '<p>The sun. It sets on December 9, and stays away until then.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Wear something that shines',
    html: '<p>In winter the village asks visitors to wear something shiny. We cannot see you in the dark.</p>'
  },
  {
    look: 'letter',
    title: 'From the otter',
    html: '<p>The tracks on the shore are mine. So was the fish.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Why red?',
    html: '<p>It was the cheapest paint there was, and it was made with fish oil. Ochre slowly caught on too.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The racks are resting',
    html: '<p>From late winter they are hung with cod, which dries in the open air. It is food, so please leave it be.</p>'
  },
  {
    look: 'poster',
    title: 'Wanted',
    html: '<p>A carrot. Not for eating. Ask for the snowman.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Mølje',
    html: '<p>Flatbread soaked in rich broth. In several parts of Norway, the north among them, it is still eaten around midday on Christmas Eve.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Pocket money',
    html: '<p>Children here earn it by cutting out cod tongues, which are a treat in these parts.</p>'
  },
  {
    look: 'scrap',
    title: 'Reminder',
    html: '<p>Turn off the village. Then look in the water, and see if it noticed.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Coming soon',
    html: '<p>The big cod. Around Christmas they set out from the Barents Sea, and they are on their way here.</p>'
  },
  {
    look: 'letter',
    true: 1,
    when: 'sheaf',
    title: 'A sheaf for the birds',
    html: '<p>A <em>julenek</em> goes up high at Christmas, where the birds can see it. If plenty of sparrows and bullfinches came, people said, the harvest would be good.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Who is at the door?',
    html: '<p>The days between Christmas and New Year are called <em>romjul</em>. Children dress up, go from house to house, and sing for cakes and sweets.</p>'
  },
  {
    look: 'recipe',
    title: 'To whoever turned my boat over',
    html: '<p>That was me. It is for the winter.</p>'
  }
];
