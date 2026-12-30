// The slips of paper on the notice board in Ginzan Onsen. The ones with a round pin are true, with sources in
// docs/places/ginzan.md. The taped ones are made up.
const inn = `<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M24 80V24M96 80V24M10 26L60 3L110 26M16 44H104M16 62H104M12 80H108M34 30H48V40H34ZM53 30H67V40H53ZM72 30H86V40H72ZM34 48H48V58H34ZM53 48H67V58H53ZM72 48H86V58H72ZM53 80V67H67V80M32 80V67H46V80"/></svg>`;
const bath = `<svg viewBox="0 0 120 76" aria-hidden="true"><path d="M10 46H110V70H10ZM22 46V70M98 46V70M34 36q-7-8 0-15t0-15M60 36q-7-8 0-15t0-15M86 36q-7-8 0-15t0-15"/></svg>`;

export default [
  {
    look: 'typed',
    true: 1,
    title: 'Rebuilt, and taller',
    html: `${inn}<p>In 1913 the river took most of the inns. The village built them again, taller.</p>`
  },
  {
    look: 'scrap',
    title: 'Found',
    html: '<p>Two very small snowmen, on the railing. No luggage. They have asked for the coldest room.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'A word for tonight',
    html: '<p><em>Nemaru.</em> Around here it means: sit down, get comfortable.</p>'
  },
  {
    look: 'poster',
    true: 1,
    when: 'bath',
    title: 'Warm your feet',
    html: `${bath}<p>The foot bath is free, from 6 in the morning to 10 at night. Bring a towel.</p>`
  },
  {
    look: 'typed',
    true: 1,
    title: 'The silver mine',
    html: '<p>Ginzan means silver mountain. The old mine had 53 tunnels. One is open to walk in, but not in the snow.</p>'
  },
  {
    look: 'scrap',
    title: 'To whoever clears the path',
    html: '<p>Thank you. It is white again. Thank you again.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'Mind the roofs, please',
    html: '<p>Walk on the river side of the diamond tiles. Snow comes down from the roofs.</p>'
  },
  {
    look: 'letter',
    true: 1,
    title: 'Pictures in plaster',
    html: '<p>Some walls here have pictures on them. They are made of plaster, with a trowel.</p>'
  },
  {
    look: 'recipe',
    true: 1,
    title: 'Thunder before the first snow',
    html: '<p>It has its own name in this part of Yamagata: <em>yukioroshi no raisama</em>.</p>'
  },
  {
    look: 'poster',
    title: 'Lost',
    html: '<p>One umbrella. It was white when I put it down, and so was everything else.</p>'
  },
  {
    look: 'typed',
    true: 1,
    title: 'A small street',
    html: '<p>It is a short, narrow street, so in winter day visitors come by turns.</p>'
  }
];
