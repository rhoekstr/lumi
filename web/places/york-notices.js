// The slips of paper on York's notice board. The ones with a round pin are true, with sources in docs/places/york.md.
// The taped ones are made up.
const lamp = `<svg viewBox="0 0 90 84" aria-hidden="true"><path d="M45 4v8M33 24l7-12h10l7 12M29 24h32M32 24l5 30h16l5-30M45 54v28M24 62h42"/><circle cx="24" cy="62" r="2.5"/><circle cx="66" cy="62" r="2.5"/><path d="M45 34c5 6 3 12 0 12s-5-6 0-12"/></svg>`;
const paw = `<svg viewBox="-60 0 180 54" aria-hidden="true"><path d="M30 26c-9 0-15 9-14 16 1 6 8 7 14 4 6 3 13 2 14-4 1-7-5-16-14-16Z"/><ellipse cx="11" cy="22" rx="5" ry="7"/><ellipse cx="23" cy="11" rx="5" ry="7"/><ellipse cx="37" cy="11" rx="5" ry="7"/><ellipse cx="49" cy="22" rx="5" ry="7"/></svg>`;

export default [
  {
    look: 'poster',
    title: 'Sundial out of order',
    html: '<p>Please try again in the morning.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'What is the bar for?',
    html: `${lamp}<p>Some old lamp posts have a bar across them. It steadied the lamplighter’s ladder. York had 1,201 gas street lamps in 1928, and 379 in 1958.</p>`
  },
  {
    look: 'letter',
    title: 'From the dog',
    html: `${paw}<p>I am sorry about your snowman. I would do it again.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'The Great East Window',
    html: '<p>23 meters tall and nearly 10 wide. The east end of York Minster, where it stands, was built from 1361 to 1405.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'You are standing in somebody’s kitchen',
    html: '<p>Perhaps. This green was once full of houses. They were pulled down between 1862 and 1937.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Two wheels, one horse',
    html: '<p>The hansom cab is named after Joseph Hansom, an architect from York, who patented the first in 1834. His driver sat in front. Two years later a new design put the driver up behind, over your head.</p>'
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>One bicycle. It is under the snow, somewhere on this green. That is all we know.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'The leaning house',
    html: '<p>St William’s College was begun in 1465, for priests of the Minster. The upper floor leans out over the street. That is called a jetty.</p>'
  },
  {
    look: 'poster',
    title: 'Snowball league',
    html: '<ol><li>The cottages</li><li>Number 2</li><li>The dog, who is not playing</li></ol>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Is it always like this?',
    html: '<p>No. Snow here usually melts quickly. Across the UK, it has lain widely on Christmas Day only four times since 1960: in 1981, 1995, 2009 and 2010. Make the most of it.</p>'
  },
  {
    look: 'typed',
    title: 'Lost: the edge of the lawn',
    html: '<p>Last seen on Tuesday.</p>',
    strips: 'I think I am on it'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Who holds up the sundial seat?',
    html: '<p>Four stone lions. The sundial was made in 1730 and came from a house near Burton-on-Trent. It was put up here around 1955.</p>'
  },
  {
    look: 'letter',
    title: 'To the person who scooped my roof',
    html: '<p>Thank you. Would you do the back?</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Look up for the cats',
    html: '<p>There are cat figures on buildings around York. They go back to 1920. We have not found one on this street, but do look.</p>'
  }
];
