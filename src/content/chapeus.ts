/**
 * The collaboration proposal for Chapéus Lisboetas, a Lisbon hat maker.
 * Single source of truth for /collaboration-proposal-chapeuslisboetas.
 * Laid out as a booklet of spreads (like the Scintillart portfolio booklet), plus a numbered selection of the
 * photographs (Scintillart 1 to 32) so they can choose the ones they like.
 * Images live in public/chapeus-lisboetas (max 1400px, webp, plus 480px thumbnails).
 * The numbers match "Scintillart numbered/numbering.csv" in Philine's folder,
 * which maps each number to Igor's original file.
 */
import type { ArrivalImage, ArrivalItem } from './arrival'

export const CHAPEUS_DIR = 'chapeus-lisboetas'

const PORTRAIT = { w: 934, h: 1400 }
const LANDSCAPE = { w: 1400, h: 934 }

/** Orientation of each numbered photograph (index 0 is Scintillart 1). */
const landscape = new Set([25, 26, 27, 28, 29])
const square45 = new Set([14]) // 1120 × 1400

export type ChapeusShot = { n: number; w: number; h: number }

export const shots: ChapeusShot[] = Array.from({ length: 32 }, (_, i) => {
  const n = i + 1
  const size = landscape.has(n) ? LANDSCAPE : square45.has(n) ? { w: 1120, h: 1400 } : PORTRAIT
  return { n, ...size }
})

const shot = (n: number, alt: string, focus?: string): ArrivalImage => {
  const s = shots[n - 1]
  return { slug: `scintillart-${n}`, w: s.w, h: s.h, alt, focus }
}

export const chapeus = {
  eyebrow: 'A collaboration proposal',
  title: 'For Chapéus Lisboetas',
  line: 'Where a spark becomes art.',
  intro: 'One hat, worn through Lisbon. A photographic story told in the streets, on the steps and by lamplight.',
  disciplines: 'Photography / Editorial storytelling',
  heroImage: shot(5, 'Seated on stone steps in the hat', '50% 40%'),

  about: {
    label: 'About',
    title: 'Images that feel lived in, not staged.',
    body: [
      'Scintillart is a creative studio by photographer Igor Świeczak and Philine Allard, working across photography, film and editorial storytelling. We are drawn to the quiet details that give something its soul: light on a brim, the texture of felt, the way a hat changes how someone moves through a city.',
      'For Chapéus Lisboetas, that means imagery with atmosphere and intent. Pictures that let someone feel the hat before they ever try it on.',
    ],
    image: shot(11, 'Walking down a Lisbon street in the hat'),
  },

  story: {
    label: 'The story',
    title: 'One hat, two days in Lisbon',
    body: 'In November we took one of your hats through Lisbon. No studio and no set: just the city, its light, and a woman living her day in it.',
    moments: [
      { title: 'The streets', detail: 'Tiled façades, cobbled pavements and an unhurried walk through the city.' },
      { title: 'The steps', detail: 'A pause on old stone stairs, the brim catching the light.' },
      { title: 'The evening', detail: 'Lamplight, a book and a quiet lounge as the day closes.' },
    ] satisfies ArrivalItem[],
    image: shot(13, 'A close portrait under the brim of the hat', '50% 30%'),
  },

  spread: {
    images: [shot(30, 'Seated on sunlit stone steps in the hat'), shot(16, 'Reading by lamplight in the hat', '40% 50%')],
    credit: 'Model: Philine Allard',
  },

  selection: {
    label: 'Your selection',
    title: 'Choose the images you love',
    body: 'Every photograph on the next page carries a number, from Scintillart 1 to Scintillart 32. Open any image to see it large, and tap the heart on the ones you would like to have.',
    steps: [
      { title: 'Open', detail: 'Tap a photograph to view it full size, and move through the set with the arrows.' },
      { title: 'Mark', detail: 'Tap the heart to add an image to your selection.' },
      { title: 'Send', detail: 'Copy your list and send it to us by email, or simply reply with the numbers.' },
    ] satisfies ArrivalItem[],
    image: shot(14, 'Laughing in the hat beside a street vendor'),
  },

  sheet: {
    label: 'The photographs',
    title: 'Scintillart 1 to 32',
    empty: 'Nothing selected yet',
    copy: 'Copy my selection',
    email: 'Email my selection',
    mailSubject: 'Our selection, Chapéus Lisboetas',
    copyright: 'All photographs © Igor Świeczak / Scintillart. Shared for viewing and selection only.',
  },

  create: {
    label: 'For Chapéus Lisboetas',
    title: 'What we create for you',
    items: [
      { title: 'Your chosen photographs', detail: 'Professionally edited, for your website, online shop, social media and other web use.' },
      { title: 'Your hats in real life', detail: 'Worn in the streets, on the steps and in the lamplit rooms of the city they are named after.' },
      { title: 'Credited with care', detail: 'Photography by Igor Świeczak, model Philine Allard.' },
    ] satisfies ArrivalItem[],
    note: 'Print usage and paid campaign usage are available separately, by agreement.',
    image: shot(28, 'At a café table among plants in the hat', '58% 50%'),
  },

  evening: shot(25, 'A lamplit lounge in the evening'),

  closing: {
    label: 'Looking ahead',
    title: 'A first collaboration',
    body: [
      'We see this as the beginning of a conversation. If the visual direction resonates with you, we would love to photograph more of your hats: a new collection, a season, or a full editorial story in Lisbon and beyond.',
      'Choose your favourites and let us know. We will gladly talk through the details together.',
    ],
    names: 'Igor Świeczak & Philine Allard',
  },
}
