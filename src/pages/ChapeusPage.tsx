import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ActionLink } from '../components/ActionLink'
import { Logotype } from '../components/Logotype'
import { brand } from '../content/brand'
import type { ArrivalImage, ArrivalItem } from '../content/arrival'
import { CHAPEUS_DIR, chapeus, shots } from '../content/chapeus'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useParallax } from '../hooks/useParallax'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import styles from './ArrivalPage.module.css'
import own from './ChapeusPage.module.css'

const base = import.meta.env.BASE_URL
const src = (n: number, thumb = false) => `${base}${CHAPEUS_DIR}/scintillart-${n}${thumb ? '-thumb' : ''}.webp`
const STORE = 'scintillart-chapeus-selection'
const TOTAL = shots.length

/** Photographs on this page are for viewing only: no dragging them out of the page. */
function Photo({ image, eager = false }: { image: ArrivalImage; eager?: boolean }) {
  return (
    <img
      className={`${styles.photo} ${own.guard}`}
      src={`${base}${CHAPEUS_DIR}/${image.slug}.webp`}
      width={image.w}
      height={image.h}
      alt={image.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={image.focus ? { objectPosition: image.focus } : undefined}
    />
  )
}

function Items({ items }: { items: ArrivalItem[] }) {
  return (
    <ul className={styles.items}>
      {items.map((item) => (
        <li key={item.title} className={styles.item}>
          <span className={styles.itemTitle}>{item.title}</span>
          {item.detail ? <span className={styles.itemDetail}>{item.detail}</span> : null}
        </li>
      ))}
    </ul>
  )
}

function Chapter({ label, title, image, flip = false, children }: { label: string; title: string; image: ArrivalImage; flip?: boolean; children: ReactNode }) {
  const id = useId()
  return (
    <section className={styles.chapter} data-flip={flip ? '' : undefined} aria-labelledby={id}>
      <div className={styles.text}>
        <p className={styles.label}>{label}</p>
        <h2 id={id} className={styles.heading}>
          {title}
        </h2>
        {children}
      </div>
      <figure className={styles.tall}>
        <Photo image={image} />
      </figure>
    </section>
  )
}

function Heart() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
    </svg>
  )
}

/** The numbered contact sheet, the selection and the full-size viewer. */
function Selection() {
  const s = chapeus.sheet
  const [picked, setPicked] = useState<number[]>([])
  const [open, setOpen] = useState(1)
  const [status, setStatus] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? '[]')
      if (Array.isArray(saved)) setPicked(saved.filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL))
    } catch {
      /* no storage: the selection simply isn't remembered */
    }
  }, [])

  const toggle = useCallback((n: number) => {
    setPicked((prev) => {
      const next = prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)
      try {
        localStorage.setItem(STORE, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const list = picked.map((n) => `Scintillart ${n}`).join(', ')
  const mail =
    `mailto:${brand.contact.email}?subject=${encodeURIComponent(s.mailSubject)}` +
    (picked.length ? `&body=${encodeURIComponent(`Our favourites: ${list}`)}` : '')

  const show = (n: number) => setOpen(((n - 1 + TOTAL) % TOTAL) + 1)
  const openViewer = (n: number, e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget
    setOpen(n)
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(list)
      setStatus(`Copied: ${list}`)
    } catch {
      setStatus(`Your selection: ${list}`)
    }
  }

  return (
    <section className={own.sheet} aria-labelledby="chapeus-sheet">
      <div className={own.sheetHead}>
        <div>
          <p className={styles.label}>{s.label}</p>
          <h2 id="chapeus-sheet" className={styles.heading}>
            {s.title}
          </h2>
        </div>
        <div className={own.selbar}>
          <p className={own.count} aria-live="polite">
            {picked.length ? `${picked.length} selected: ${picked.join(', ')}` : s.empty}
          </p>
          <button type="button" className={own.btn} onClick={copy} disabled={!picked.length}>
            {s.copy}
          </button>
          <ActionLink href={mail}>{s.email}</ActionLink>
        </div>
      </div>
      <p className={own.status} role="status">
        {status}
      </p>

      <ul className={own.grid}>
        {shots.map(({ n }) => {
          const on = picked.includes(n)
          return (
            <li key={n} className={own.cell} data-picked={on ? '' : undefined}>
              <button type="button" className={own.open} onClick={(e) => openViewer(n, e)} aria-label={`Open Scintillart ${n}`}>
                <img className={own.thumb} src={src(n, true)} alt="" loading="lazy" decoding="async" draggable={false} />
                <span className={own.num}>Scintillart {n}</span>
              </button>
              <button type="button" className={own.heart} aria-pressed={on} aria-label={`Select Scintillart ${n}`} onClick={() => toggle(n)}>
                <Heart />
              </button>
            </li>
          )
        })}
      </ul>
      <p className={styles.note}>{s.copyright}</p>

      <dialog
        ref={dialog}
        className={own.viewer}
        aria-label={`Scintillart ${open}`}
        onClose={() => opener.current?.focus()}
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') show(open - 1)
          if (e.key === 'ArrowRight') show(open + 1)
        }}
      >
        <div className={own.stage}>
          <img className={`${own.large} ${own.guard}`} src={src(open)} alt={`Scintillart ${open}`} draggable={false} />
        </div>
        <p className={own.wm}>© Igor Świeczak / Scintillart · for selection only</p>
        <div className={own.bar}>
          <button type="button" className={own.btn} onClick={() => show(open - 1)} aria-label="Previous photograph">
            ←
          </button>
          <span className={own.lbTitle}>Scintillart {open}</span>
          <button type="button" className={own.btn} onClick={() => show(open + 1)} aria-label="Next photograph">
            →
          </button>
          <button type="button" className={own.btn} aria-pressed={picked.includes(open)} onClick={() => toggle(open)}>
            <span className={own.inlineHeart}>
              <Heart />
            </span>
            {picked.includes(open) ? 'Selected' : 'Select'}
          </button>
          <button type="button" className={own.btn} onClick={close}>
            Close
          </button>
        </div>
      </dialog>
    </section>
  )
}

/**
 * /collaboration-proposal-chapeuslisboetas: the proposal for Chapéus Lisboetas, built like
 * /arrival-in-lisbon (hero, chapters, spreads, signed close) with a numbered selection of
 * the photographs. Reachable by link only (noindex). Right-click, dragging, saving and
 * printing are blocked on the page as a deterrent; screenshots can't be prevented.
 */
export default function ChapeusPage() {
  const c = chapeus
  useDocumentTitle(`Collaboration proposal, Chapéus Lisboetas · ${brand.name}`)
  useSmoothScroll()
  const banner = useRef<HTMLElement>(null)
  useParallax(banner)

  useEffect(() => {
    const block = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) e.preventDefault()
    }
    window.addEventListener('keydown', block)
    return () => window.removeEventListener('keydown', block)
  }, [])

  return (
    <main className={`${styles.page} ${own.protect}`} onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
      <header className={styles.top}>
        <Link to="/" className={styles.home} aria-label={`${brand.name}, home`}>
          <Logotype />
        </Link>
        <p className={styles.eyebrow}>{c.eyebrow}</p>
      </header>

      <section className={styles.hero}>
        <figure className={styles.banner} ref={banner}>
          <Photo image={c.heroImage} eager />
        </figure>
        <div className={styles.heroText}>
          <div className={styles.heroTitle}>
            <h1 className={styles.title} tabIndex={-1} data-route-heading="">
              {c.title}
            </h1>
          </div>
          <div className={styles.heroIntro}>
            <p className={styles.line}>{c.line}</p>
            <p className={styles.intro}>{c.intro}</p>
            <p className={styles.label}>{c.disciplines}</p>
          </div>
        </div>
      </section>

      <Chapter label={`01 ${c.about.label}`} title={c.about.title} image={c.about.image}>
        {c.about.body.map((p) => (
          <p key={p} className={styles.body}>
            {p}
          </p>
        ))}
      </Chapter>

      <Chapter label={`02 ${c.story.label}`} title={c.story.title} image={c.story.image} flip>
        <p className={styles.body}>{c.story.body}</p>
        <Items items={c.story.moments} />
      </Chapter>

      <figure className={styles.pair}>
        {c.spread.images.map((image) => (
          <Photo key={image.slug} image={image} />
        ))}
        <figcaption className={styles.credit}>{c.spread.credit}</figcaption>
      </figure>

      <Chapter label={`03 ${c.selection.label}`} title={c.selection.title} image={c.selection.image}>
        <p className={styles.body}>{c.selection.body}</p>
        <Items items={c.selection.steps} />
      </Chapter>

      <Selection />

      <Chapter label={`04 ${c.create.label}`} title={c.create.title} image={c.create.image} flip>
        <Items items={c.create.items} />
        <p className={styles.note}>{c.create.note}</p>
      </Chapter>

      <figure className={styles.wide}>
        <Photo image={c.evening} />
      </figure>

      <section className={styles.closing} aria-labelledby="chapeus-closing">
        <div className={styles.closingText}>
          <p className={styles.label}>05 {c.closing.label}</p>
          <h2 id="chapeus-closing" className={styles.heading}>
            {c.closing.title}
          </h2>
          {c.closing.body.map((p) => (
            <p key={p} className={styles.body}>
              {p}
            </p>
          ))}
        </div>
        <div className={styles.sign}>
          <img
            className={styles.signature}
            src={`${base}arrival/igor-swieczak-signature.png`}
            width={500}
            height={142}
            alt="Igor Świeczak photography"
            loading="lazy"
            draggable={false}
          />
          <p className={styles.label}>{c.closing.names}</p>
        </div>
      </section>

      <footer className={styles.footer}>
        <Link to="/" className={styles.mark} aria-label={`${brand.name}, home`}>
          <Logotype />
        </Link>
        <p className={styles.line}>{brand.line}</p>
        <ActionLink href={`mailto:${brand.contact.email}`}>{brand.contact.email}</ActionLink>
      </footer>
    </main>
  )
}
