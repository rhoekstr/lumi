// The slips of paper on the notice board in Rothenburg. The ones with a round pin are true, with sources in
// docs/places/rothenburg.md. The taped ones are made up.
const horn = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 14C22 46 58 58 92 30L88 8C66 34 34 34 15 11ZM88 8Q102 12 92 30M8 15l8-6M34 30l-5 13M66 27l6 18M31 42Q48 72 70 44"/></svg>`;
const house = `<svg viewBox="0 0 120 96" aria-hidden="true"><path d="M8 92V34H30V92M6 34Q19 28 32 34M11 32V20H27V32M9 20Q19 2 29 20ZM19 10V3M30 92H112V56H30M26 56Q60 44 72 8Q84 44 116 56M54 92V78a8 8 0 0 1 16 0V92M38 64h10v12H38ZM80 64h10v12H80ZM96 64h10v12H96ZM19 92V82"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'This house has the wrong name',
    html: `${house}<p>Everyone calls it the Hegereiterhaus, after the men who guarded the town’s border. That is a mix-up from the 1800s. It was the hospital’s kitchen, built in 1591.</p>`
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>One cat. He is out by the houses, and would like it known that he is not lost.</p>'
  },
  {
    look: 'poster',
    true: 1,
    when: 'clock',
    title: 'The night watchman',
    html: `${horn}<p>He walked these streets until 1920, lit the lamps and sang on the hour. The horn was for fires, and the long axe for rough company.</p>`
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Snowballs, fresh today',
    html: '<p>A Schneeball is a cake here. Strips of dough, fried in a ball, then dusted with sugar. People around here have made them for at least 400 years.</p>'
  },
  {
    look: 'recipe',
    title: 'Snowballs, also fresh today',
    html: '<p>Not a cake. Please stop asking the snowman for sugar.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'New roof?',
    html: '<p>In the old town it has to be beaver tails. Those are the flat red tiles with a round end.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Over the hospital gate',
    html: '<p><em>Pax intrantibus, salus exeuntibus.</em> Peace to those who come in, and salvation to those who go out.</p>'
  },
  {
    look: 'poster',
    title: 'Choir practice',
    html: '<p>Thursday, by the stove. Anyone who can hold a note is welcome. Anyone who can hold a tray of cake is more welcome.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Sweep your path, please',
    html: '<p>Between 7 in the morning and 8 at night, the way past your house must be clear. Grit comes first. Salt is the exception.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Next door: the brewery',
    html: '<p>The long house was the hospital’s wash house and its brewery. The dates on it are 1619 and 1661. The tall gable in its roof held a crane.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'New Year pretzel',
    html: '<p>In Franconia, friends give each other a pretzel at New Year. It is meant to keep bad luck, illness and hunger away.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Bring the washing in',
    html: '<p>These are the <em>Rauhnächte</em>, the nights between Christmas and January 6. People said the Wild Hunt rode by, and might take white sheets off the line.</p>'
  },
  {
    look: 'scrap',
    title: 'To the watchman',
    html: '<p>It was a very fine note. It was also ten past two.</p>'
  }
];
