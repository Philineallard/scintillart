/**
 * The collaboration proposal for Valverde Lisboa, a hotel in Lisbon.
 * Single source of truth for /collaboration-proposal-valverdelisboa (booklet layout,
 * see proposal.ts). Images: public/valverde-lisboa (87 photographs, 13 November 2026;
 * 12 of Igor's 99 were taken out at Philine's request and the rest renumbered).
 */
import { type Proposal, type Size, selectionSteps, sheetText, shotOf } from './proposal'

const P: Size = [934, 1400]
const L: Size = [1400, 934]
const landscape = new Set([16, 33, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 63, 85])
const sizes: Size[] = Array.from({ length: 87 }, (_, i) => {
  const n = i + 1
  if (landscape.has(n)) return L
  if (n === 9) return [1120, 1400]
  return P
})
const shot = shotOf(sizes)

export const valverde: Proposal = {
  dir: 'valverde-lisboa',
  sizes,
  store: 'scintillart-valverde-selection',
  docTitle: 'Collaboration proposal, Valverde Lisboa · Scintillart',
  eyebrow: 'A collaboration proposal',
  title: 'For Valverde Lisboa',
  line: 'Where a spark becomes art.',
  intro: 'An evening at Valverde, told through photography: the lounges, the restaurant and the garden.',
  disciplines: 'Photography / Editorial storytelling',
  heroImage: shot(13, 'A guest in a hat reading in a lamplit lounge', '45% 50%'),

  about: {
    label: 'About',
    title: 'Images that feel lived in, not staged.',
    body: [
      'Scintillart is a creative studio by photographer Igor Świeczak and Philine Allard, working across photography, film and editorial storytelling. We are drawn to the quiet details that give a place its soul: light moving across a wall, a table before dinner, the hush of a room just before evening.',
      'For a hotel, that means imagery with atmosphere and intent. Pictures that let a future guest feel the stay before they book it.',
    ],
    image: shot(20, 'A floor lamp glowing beside an armchair in the lounge'),
  },

  story: {
    label: 'The story',
    title: 'An evening at Valverde',
    body: 'In November we photographed an evening at Valverde Lisboa. No set and no styling: just your spaces as they are, the glow of the lamps, and a guest settling in for the night.',
    moments: [
      { title: 'The lounges', detail: 'Lamplight, books and deep armchairs as the day fades.' },
      { title: 'The restaurant', detail: 'Set tables, warm light and the quiet before dinner.' },
      { title: 'The garden', detail: 'Green leaves, flowers and the courtyard outside.' },
    ],
    image: shot(69, 'Restaurant tables beside a tall plant under warm lamps'),
  },

  spread: {
    images: [shot(25, 'Reading in an armchair under a lamp'), shot(67, 'A candlelit restaurant table set for dinner')],
    credit: 'Model: Philine Allard',
  },

  selection: {
    label: 'Your selection',
    title: 'Choose the images you love',
    body: 'Every photograph on the next pages carries a number, from Scintillart 1 to Scintillart 87. Open any image to see it large, and tap the heart on the ones you would like to have.',
    steps: selectionSteps,
    image: shot(36, 'A lit shelf with objects beneath a pendant lamp'),
  },

  sheet: sheetText('Valverde Lisboa'),

  create: {
    label: 'For Valverde Lisboa',
    title: 'What we create for you',
    items: [
      { title: 'Your chosen photographs', detail: 'Professionally edited, for your website, social media, booking platforms and other web use.' },
      { title: 'Your spaces, lived in', detail: 'The lounges, the restaurant and the garden as a guest experiences them, at the hour they glow.' },
      { title: 'Credited with care', detail: 'Photography by Igor Świeczak, model Philine Allard.' },
    ],
    note: 'Print usage and paid campaign usage are available separately, by agreement.',
    image: shot(68, 'A round table lit for dinner in the restaurant'),
  },

  evening: shot(40, 'The lounge in the evening, lamps lit'),

  closing: {
    label: 'Looking ahead',
    title: 'A first collaboration',
    body: [
      'We see this as the beginning of a conversation. If the visual direction resonates with your team, we would be glad to discuss a content partnership in the future.',
      'Choose your favourites and let us know. We will gladly talk through the details together.',
    ],
    names: 'Igor Świeczak & Philine Allard',
  },
}
