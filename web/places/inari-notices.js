// The slips of paper on Inari's notice board. The ones with a round pin are true, with sources in docs/places/inari.md.
// The taped ones are made up, and are never about Sámi people or their culture.
const mitten = `<svg viewBox="0 0 60 64" aria-hidden="true"><path d="M17 45C10 27 14 7 29 6s18 13 16 26c2-6 11-9 12-3 1 7-6 14-13 18Z"/><path d="M15 46l29 2-1 12-27-2Z"/><path d="M19 27l5 4 5-5 5 5 6-5M18 36l6 4 5-5 5 5 8-5"/></svg>`;
const lantern = `<svg viewBox="0 0 120 74" aria-hidden="true"><circle cx="19" cy="60" r="11"/><circle cx="42" cy="62" r="11"/><circle cx="79" cy="62" r="11"/><circle cx="102" cy="60" r="11"/><circle cx="29" cy="40" r="11"/><circle cx="92" cy="40" r="11"/><circle cx="42" cy="20" r="11"/><circle cx="79" cy="20" r="11"/><path d="M56 70V48h9v22M60 48c-6-7 0-9 0-15 5 6 6 10 0 15"/></svg>`;

export default [
  {
    look: 'poster',
    title: 'Village meeting',
    html: '<p>Thursday at six, in the hall</p><ol><li>Who clears the path</li><li>Coffee</li><li>Who clears the path, continued</li></ol>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'How to build a snow lantern',
    html: `${lantern}<p>Stand a candle in the snow. Build a ring of snowballs around it, with gaps so the light gets out. Go up, ring by ring. Leave the top open, so the candle has air.</p><p>In Finnish it is a <i>lumilyhty</i>. People light them around Christmas.</p>`
  },
  { look: 'scrap', title: 'Lost', html: `${mitten}<p>One mitten. Left hand.</p>` },
  {
    look: 'typed',
    true: 1,
    title: 'The sun',
    html: '<p><b>Closed for the season</b></p><p>It set in early December and is back around January 10. Until then, blue light is served daily around noon.</p>'
  },
  {
    look: 'letter',
    title: 'To whoever keeps shaking the big pine',
    html: '<p>I was standing under it.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Why is that shed on legs?',
    html: '<p>It is a storehouse. Some Sámi storehouses stand on a single pole, which kept food from animals, with a ladder that could be taken away.</p>'
  },
  {
    look: 'typed',
    title: 'Sled partner wanted',
    html: '<p>Must enjoy going down. Must also enjoy walking back up.</p>',
    strips: 'Ask for me at the hill'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Seven lights in the window',
    html: '<p>The arch in the window is a sign that Christmas is near. Finland changed to electric ones in the 1960s, because of the risk of fire.</p>'
  },
  { look: 'scrap', title: 'Found', html: '<p>One mitten. Also left hand. Not the lost one. I checked.</p>' },
  {
    look: 'typed',
    true: 1,
    title: 'Northern lights',
    html: '<p>Near here they show up on about every other clear night, most often around midnight. No tickets needed. Dress warmly.</p>'
  },
  {
    look: 'letter',
    title: 'To the snowman',
    html: '<p>You have been looking at my house since Tuesday. Would you like some soup? Perhaps not soup.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Reindeer, then and now',
    html: '<p>Reindeer pulled the sleds here until snowmobiles came in the 1960s and 1970s. Now herders ride snowmobiles, and visitors can still take a sleigh ride.</p>'
  },
  {
    look: 'poster',
    true: 1,
    title: 'Four official languages',
    html: '<p>Finnish, Inari Sámi, Northern Sámi and Skolt Sámi are all official in the municipality of Inari. To learn more, visit <a href="https://siida.fi/" target="_blank" rel="noopener">Siida, the Sámi museum</a>.</p>'
  }
];
