/**
 * Shared shape of the client proposal booklets (/collaboration-proposal-…), rendered by
 * src/pages/ProposalBooklet.tsx. Each client has its own content file (chapeus.ts,
 * valverde.ts) and its own image folder in public/ (max 1400px webp plus -thumb.webp
 * and grain.png). Photograph numbers match "Scintillart numbered/numbering.csv" in the
 * client's folder on Philine's computer, which maps each number to Igor's original file.
 */
import type { ArrivalImage, ArrivalItem } from './arrival'

export type Size = [number, number]

export type Proposal = {
  /** Folder in public/ holding scintillart-N.webp, scintillart-N-thumb.webp and grain.png. */
  dir: string
  /** Width and height of each numbered photograph, in order (index 0 is Scintillart 1). */
  sizes: Size[]
  /** localStorage key for the visitor's selection. */
  store: string
  docTitle: string
  eyebrow: string
  title: string
  line: string
  intro: string
  disciplines: string
  heroImage: ArrivalImage
  about: { label: string; title: string; body: string[]; image: ArrivalImage }
  story: { label: string; title: string; body: string; moments: ArrivalItem[]; image: ArrivalImage }
  spread: { images: ArrivalImage[]; credit: string }
  selection: { label: string; title: string; body: string; steps: ArrivalItem[]; image: ArrivalImage }
  sheet: { label: string; empty: string; copy: string; email: string; mailSubject: string; copyright: string }
  create: { label: string; title: string; items: ArrivalItem[]; note: string; image: ArrivalImage }
  evening: ArrivalImage
  closing: { label: string; title: string; body: string[]; names: string }
}

/** One numbered photograph as an image, with its real size. */
export const shotOf =
  (sizes: Size[]) =>
  (n: number, alt: string, focus?: string): ArrivalImage => {
    const [w, h] = sizes[n - 1]
    return { slug: `scintillart-${n}`, w, h, alt, focus }
  }

/** How to choose: the same three steps in every booklet. */
export const selectionSteps: ArrivalItem[] = [
  { title: 'Open', detail: 'Tap a photograph to view it full size, and move through the set with the arrows.' },
  { title: 'Mark', detail: 'Tap the heart to add an image to your selection.' },
  { title: 'Send', detail: 'Copy your list and send it to us by email, or simply reply with the numbers.' },
]

export const sheetText = (client: string) => ({
  label: 'The photographs',
  empty: 'Nothing selected yet',
  copy: 'Copy my selection',
  email: 'Email my selection',
  mailSubject: `Our selection, ${client}`,
  copyright: 'All photographs © Igor Świeczak / Scintillart. Shared for viewing and selection only.',
})
