// The slips of paper on the shop's board in Khatgal. The ones with a round pin are true, with sources in docs/places/khovsgol.md.
// The taped ones are made up.
const ger = `<svg viewBox="0 0 120 62" aria-hidden="true"><path d="M14 54V30Q60 38 106 30V54Q60 62 14 54M11 30Q18 16 50 9H70Q102 16 109 30Q60 39 11 30M50 58V37H70V58M66 9V2"/></svg>`;
const dipper = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M92 8L108 24L92 48L74 44Z M74 44L54 54L38 60L22 66"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'Which way is north?',
    html: `${ger}<p>The door of a ger faces south. You can see the doors from here, so you are looking north, up the lake.</p>`
  },
  {
    look: 'scrap',
    title: 'Lost',
    html: '<p>One bell, from a yak. She is now very hard to find, and seems pleased about it.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Nokhoi khor!',
    html: '<p>Call it out before you walk up to a ger. It means: hold the dog.</p>'
  },
  {
    look: 'letter',
    title: 'From the dog',
    html: '<p>I have checked the snowman. He may stay.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Stay off the ice',
    html: '<p>The lake freezes from this end, and takes weeks to do it. New ice is thin. In December 2026, “no entry” signs went up on the ice near here.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Over, not on',
    html: '<p>The sill of a ger is thought of as the neck of the home. Do not stand, sit or lean on it. Step over.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'What is the sled for?',
    html: '<p>Until the 1990s, a horse and sled were the main way to get about around the lake. The ice festival was started to bring the custom back.</p>'
  },
  {
    look: 'poster',
    title: 'Home wanted',
    html: '<p>By a quiet snowman. Somewhere shady, please.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    when: 'fire',
    title: 'Where is the fire?',
    html: '<p>Indoors, in the iron stove in the middle of the ger. It stands for the whole family, so nobody throws rubbish in it or water on it.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Those trees are not dead',
    html: '<p>They are Siberian larches. They drop their needles in the fall, and stand bare until spring.</p>'
  },
  {
    look: 'scrap',
    title: 'To the wind',
    html: '<p>You have my shopping list. It says tea, flour and string.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Look low',
    html: `${dipper}<p>On a winter evening the Big Dipper sits just over the lake, with its handle hanging down.</p>`
  },
  {
    look: 'letter',
    when: 'parcel',
    title: 'Your parcel is here',
    html: '<p>It is on the bench. Please leave the string. It is good string.</p>'
  }
];
