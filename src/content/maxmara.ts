/**
 * The collaboration proposal for Max Mara.
 * Single source of truth for /collaboration-proposal-maxmara (booklet layout, see
 * proposal.ts). Images: public/maxmara (17 photographs, 13 November 2026, Lisbon).
 */
import { type Proposal, type Size, selectionSteps, sheetText, shotOf } from './proposal'

const sizes: Size[] = Array.from({ length: 17 }, () => [934, 1400] as Size)
const shot = shotOf(sizes)

export const maxmara: Proposal = {
  dir: 'maxmara',
  sizes,
  store: 'scintillart-maxmara-selection',
  docTitle: 'Collaboration proposal, Max Mara · Scintillart',
  eyebrow: 'A collaboration proposal',
  title: 'For Max Mara',
  line: 'Where a spark becomes art.',
  intro: 'One coat, one afternoon in Lisbon. A photographic story told on a balcony above the city and inside the store.',
  disciplines: 'Photography / Editorial storytelling',
  heroImage: shot(8, 'Smiling in a grey coat beside a balcony column', '50% 35%'),

  about: {
    label: 'About',
    title: 'Images that feel lived in, not staged.',
    body: [
      'Scintillart is a creative studio by photographer Igor Świeczak and Philine Allard, working across photography, film and editorial storytelling. We are drawn to the quiet details that give something its soul: the fall of the wool, the line of a coat, the way it moves when someone turns.',
      'For Max Mara, that means imagery with atmosphere and intent. Pictures that let someone feel the coat before they ever try it on.',
    ],
    image: shot(2, 'Standing in an open balcony door in a long grey coat'),
  },

  story: {
    label: 'The story',
    title: 'An afternoon in Lisbon',
    body: 'In November we spent an afternoon in Lisbon with one of your coats. No set and no styling team: just the light from the balcony, the quiet of the store, and a woman wearing the coat as her own.',
    moments: [
      { title: 'The balcony', detail: 'Autumn light, an open door and the coat in movement.' },
      { title: 'The store', detail: 'Warm wood, soft light and a quiet moment in the chair.' },
      { title: 'The details', detail: 'The weight of the cloth, the cut of the sleeve, the ease of the fit.' },
    ],
    image: shot(6, 'Turning and smiling in the grey coat on the balcony'),
  },

  spread: {
    images: [shot(11, 'Laughing in the balcony doorway, coat open'), shot(15, 'Seated in a chair inside the store, under a ring of light')],
    credit: 'Model: Philine Allard',
  },

  selection: {
    label: 'Your selection',
    title: 'Choose the images you love',
    body: 'Every photograph on the next page carries a number, from Scintillart 1 to Scintillart 17. Open any image to see it large, and tap the heart on the ones you would like to have.',
    steps: selectionSteps,
    image: shot(7, 'Smiling at the camera by the balcony door'),
  },

  sheet: sheetText('Max Mara'),

  create: {
    label: 'For Max Mara',
    title: 'What we create for you',
    items: [
      { title: 'Your chosen photographs', detail: 'Professionally edited, for your website, social media and other web use.' },
      { title: 'Your coat, lived in', detail: 'Worn in the light of the city, the way a woman would wear it on her own afternoon.' },
      { title: 'Credited with care', detail: 'Photography by Igor Świeczak, model Philine Allard.' },
    ],
    note: 'Print usage and paid campaign usage are available separately, by agreement.',
    image: shot(16, 'Seated in the store under a ring of light'),
  },

  evening: shot(13, 'A clothing rail and a table with water bottles in the store', '50% 60%'),

  closing: {
    label: 'Looking ahead',
    title: 'A first collaboration',
    body: [
      'We see this as the beginning of a conversation. If the visual direction resonates with your team, we would love to photograph a full story for a new season, in Lisbon and beyond.',
      'Choose your favourites and let us know. We will gladly talk through the details together.',
    ],
    names: 'Igor Świeczak & Philine Allard',
  },
}
