// The slips of paper on the notice board in Suzdal. The ones with a round pin are true, with sources in
// docs/places/suzdal.md. The taped ones are made up.
const boot = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M40 8H62V36Q84 36 92 48Q94 60 84 62H46Q38 62 38 50ZM38 50Q64 56 92 50M40 14H62"/></svg>`;
const envelope = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M22 10H98V60H22ZM22 10L60 40L98 10M22 60L50 32M98 60L70 32"/><circle cx="60" cy="42" r="6"/></svg>`;

export default [
  {
    look: 'poster',
    true: 1,
    title: 'Christmas is on January 7',
    html: '<p>The church here keeps the old calendar, and it runs 13 days behind. If you have had Christmas already, have another.</p>'
  },
  {
    look: 'typed',
    true: 1,
    when: 'boot',
    title: 'How to throw a boot',
    html: `${boot}<p>In the days after Christmas, a girl threw her left boot over the gate. The toe showed where her husband would come from. If it pointed home, there was no wedding that year.</p>`
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One boot, gray, left foot. The toe pointed at the post office. We are not reading anything into this.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Three horses, two gaits',
    html: '<p>The middle horse of a <em>troika</em> trots. The two beside it canter, and look out to the sides. Somebody has to enjoy the view.</p>'
  },
  {
    look: 'typed',
    true: 1,
    when: 'mailbox',
    title: 'Why the mailbox has a picture on it',
    html: `${envelope}<p>It was for everyone who could not read. The envelope was painted by hand, for about 80 years.</p>`
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Sbiten',
    html: '<p>Honey, water and spices, hot. It was sold in the street from a pot that kept it warm. Hold the cup in both mittens.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'New Year, again',
    html: '<p>By the old calendar the year begins on January 14. So there are two. The second one is quieter.</p>'
  },
  {
    look: 'scrap',
    title: 'Snowball rules',
    html: '<p>Nothing over the gate, please. The gate is for boots.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'What the carving is for',
    html: '<p>A window frame here is a <em>nalichnik</em>. It covers the gap between the window and the wall. A plain board would do that too, but look at them.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'No nails',
    html: '<p>The little log church across the river was built in 1766 without metal nails. It stood in a village then. It moved to town in 1960.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Cucumbers',
    html: '<p>This is a town of gardeners, with a festival for the cucumber every July. The old families eat theirs with honey. Try it before you say anything.</p>'
  },
  {
    look: 'scrap',
    title: 'To the hare',
    html: '<p>The cabbages are mine. The footprints are yours. We should talk.</p>'
  }
];
