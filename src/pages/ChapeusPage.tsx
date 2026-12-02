import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Logotype } from '../components/Logotype'
import { brand } from '../content/brand'
import type { ArrivalImage, ArrivalItem } from '../content/arrival'
import { CHAPEUS_DIR, chapeus, shots } from '../content/chapeus'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import styles from './ChapeusPage.module.css'

const base = import.meta.env.BASE_URL
const src = (n: number, thumb = false) => `${base}${CHAPEUS_DIR}/scintillart-${n}${thumb ? '-thumb' : ''}.webp`
const STORE = 'scintillart-chapeus-selection'
const TOTAL = shots.length
/** The booklet is drawn at this size and scaled to fit; phones get the spreads stacked. */
const W = 1120
const H = 800
const STACK = '(max-width: 760px)'

/** Photographs on this page are for viewing only: no dragging them out of the page. */
function Photo({ image, className, eager = false }: { image: ArrivalImage; className?: string; eager?: boolean }) {
  return (
    <img
      className={[styles.photo, className].filter(Boolean).join(' ')}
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

/** Text on the paper side of a spread. */
function Text({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <div className={`${styles.half} ${styles.text} ${styles.paper}`}>
      <p className={styles.label}>{label}</p>
      <h2 className={styles.heading}>{title}</h2>
      {children}
    </div>
  )
}

const Fold = () => <div className={styles.fold} aria-hidden="true" />

function Heart() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
    </svg>
  )
}

/** The numbered contact sheet with its selection; the viewer opens on top. */
function Sheet({ picked, toggle, onOpen }: { picked: number[]; toggle: (n: number) => void; onOpen: (n: number, e: MouseEvent<HTMLButtonElement>) => void }) {
  const s = chapeus.sheet
  const [status, setStatus] = useState('')
  const list = picked.map((n) => `Scintillart ${n}`).join(', ')
  const mail =
    `mailto:${brand.contact.email}?subject=${encodeURIComponent(s.mailSubject)}` +
    (picked.length ? `&body=${encodeURIComponent(`Our favourites: ${list}`)}` : '')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(list)
      setStatus(`Copied: ${list}`)
    } catch {
      setStatus(`Your selection: ${list}`)
    }
  }

  return (
    <div className={`${styles.sheet} ${styles.paper}`}>
      <div className={styles.sheetHead}>
        <div>
          <p className={styles.label}>{s.label}</p>
          <h2 className={styles.heading}>{s.title}</h2>
        </div>
        <div className={styles.selbar}>
          <p className={styles.count} aria-live="polite">
            {status || (picked.length ? `${picked.length} selected: ${picked.join(', ')}` : s.empty)}
          </p>
          <button type="button" className={styles.btn} onClick={copy} disabled={!picked.length}>
            {s.copy}
          </button>
          <a className={styles.btn} href={mail}>
            {s.email}
          </a>
        </div>
      </div>
      <ul className={styles.grid}>
        {shots.map(({ n }) => {
          const on = picked.includes(n)
          return (
            <li key={n} className={styles.cell} data-picked={on ? '' : undefined}>
              <button type="button" className={styles.open} onClick={(e) => onOpen(n, e)} aria-label={`Open Scintillart ${n}`}>
                <img className={styles.thumb} src={src(n, true)} alt="" loading="lazy" decoding="async" draggable={false} />
                <span className={styles.num}>Scintillart {n}</span>
              </button>
              <button type="button" className={styles.heart} aria-pressed={on} aria-label={`Select Scintillart ${n}`} onClick={() => toggle(n)}>
                <Heart />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/**
 * /collaboration-proposal-chapeuslisboetas: the proposal for Chapéus Lisboetas as a booklet
 * of spreads you page through (Previous / Next, dots, arrow keys), the same layout as the
 * Scintillart portfolio booklet. Spread 6 is the numbered selection (Scintillart 1 to 32).
 * On phones the spreads stack into one scroll. Reachable by link only (noindex).
 * Right-click, dragging, saving and printing are blocked as a deterrent; screenshots can't be.
 */
export default function ChapeusPage() {
  const c = chapeus
  useDocumentTitle(`Collaboration proposal, Chapéus Lisboetas · ${brand.name}`)

  const [page, setPage] = useState(0)
  const [scale, setScale] = useState(1)
  const [picked, setPicked] = useState<number[]>([])
  const [open, setOpen] = useState(1)
  const stage = useRef<HTMLDivElement>(null)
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

  const show = (n: number) => setOpen(((n - 1 + TOTAL) % TOTAL) + 1)
  const openViewer = (n: number, e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget
    setOpen(n)
    dialog.current?.showModal()
  }
  const closeViewer = () => dialog.current?.close()

  const spreads: { label: string; body: ReactNode; className?: string }[] = [
    {
      label: 'Cover',
      body: (
        <>
          <Photo image={c.heroImage} className={styles.half} eager />
          <div className={`${styles.half} ${styles.cover} ${styles.paper}`}>
            <p className={styles.label}>{c.eyebrow}</p>
            <div className={styles.brandBlock}>
              <span className={styles.wordmark}>
                <Logotype />
              </span>
              <p className={styles.line}>{c.line}</p>
            </div>
            <div className={styles.brandBlock}>
              <span className={styles.rule} />
              <h1 className={styles.coverTitle} tabIndex={-1} data-route-heading="">
                {c.title}
              </h1>
              <p className={styles.body}>{c.intro}</p>
            </div>
            <p className={styles.label}>{c.disciplines}</p>
          </div>
          <Fold />
        </>
      ),
    },
    {
      label: c.about.label,
      className: styles.reverse,
      body: (
        <>
          <Text label={`01   ${c.about.label}`} title={c.about.title}>
            {c.about.body.map((p) => (
              <p key={p} className={styles.body}>
                {p}
              </p>
            ))}
          </Text>
          <Photo image={c.about.image} className={styles.half} />
          <Fold />
        </>
      ),
    },
    {
      label: c.story.label,
      body: (
        <>
          <Photo image={c.story.image} className={styles.half} />
          <Text label={`02   ${c.story.label}`} title={c.story.title}>
            <p className={styles.body}>{c.story.body}</p>
            <Items items={c.story.moments} />
          </Text>
          <Fold />
        </>
      ),
    },
    {
      label: 'Photographs',
      className: `${styles.two} ${styles.paper}`,
      body: (
        <>
          {c.spread.images.map((image) => (
            <Photo key={image.slug} image={image} className={styles.pairPhoto} />
          ))}
          <p className={styles.credit}>{c.spread.credit}</p>
          <Fold />
        </>
      ),
    },
    {
      label: c.selection.label,
      className: styles.reverse,
      body: (
        <>
          <Text label={`03   ${c.selection.label}`} title={c.selection.title}>
            <p className={styles.body}>{c.selection.body}</p>
            <Items items={c.selection.steps} />
          </Text>
          <Photo image={c.selection.image} className={styles.half} />
          <Fold />
        </>
      ),
    },
    {
      label: c.sheet.label,
      body: <Sheet picked={picked} toggle={toggle} onOpen={openViewer} />,
    },
    {
      label: c.create.label,
      className: styles.reverse,
      body: (
        <>
          <Text label={`04   ${c.create.label}`} title={c.create.title}>
            <Items items={c.create.items} />
            <p className={styles.note}>{c.create.note}</p>
          </Text>
          <Photo image={c.create.image} className={styles.half} />
          <Fold />
        </>
      ),
    },
    {
      label: 'Evening',
      className: styles.wide,
      body: <Photo image={c.evening} className={styles.full} />,
    },
    {
      label: c.closing.label,
      body: (
        <>
          <Text label={`05   ${c.closing.label}`} title={c.closing.title}>
            {c.closing.body.map((p) => (
              <p key={p} className={styles.body}>
                {p}
              </p>
            ))}
          </Text>
          <div className={`${styles.half} ${styles.sign} ${styles.paper}`}>
            <div className={styles.brandBlock}>
              <span className={styles.wordmarkSmall}>
                <Logotype />
              </span>
              <p className={styles.line}>{brand.line}</p>
            </div>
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
            <a className={styles.mail} href={`mailto:${brand.contact.email}`}>
              {brand.contact.email}
            </a>
          </div>
          <Fold />
        </>
      ),
    },
  ]
  const last = spreads.length - 1
  const go = useCallback((i: number) => setPage(Math.max(0, Math.min(last, i))), [last])

  // Scale the 1120 × 800 booklet to the space available (never above its own size).
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const fit = () => setScale(Math.min(1, el.clientWidth / W, (window.innerHeight - 150) / H))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) {
        e.preventDefault()
        return
      }
      if (dialog.current?.open) {
        if (e.key === 'ArrowLeft') setOpen((n) => ((n - 2 + TOTAL) % TOTAL) + 1)
        if (e.key === 'ArrowRight') setOpen((n) => (n % TOTAL) + 1)
        return
      }
      if (window.matchMedia(STACK).matches) return
      if (e.key === 'ArrowLeft') go(page - 1)
      if (e.key === 'ArrowRight') go(page + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, page])

  return (
    <main className={styles.page} onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
      <div className={styles.stage} ref={stage} style={{ ['--k' as string]: scale }}>
        <div className={styles.deck}>
          {spreads.map((s, i) => (
            <section
              key={s.label}
              className={[styles.spread, s.className].filter(Boolean).join(' ')}
              data-on={i === page ? '' : undefined}
              aria-label={s.label}
            >
              {s.body}
            </section>
          ))}
        </div>
      </div>

      <nav className={styles.nav} aria-label="Pages">
        <button type="button" className={styles.btn} onClick={() => go(page - 1)} disabled={page === 0}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className={styles.chev}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Previous
        </button>
        <div className={styles.dots}>
          {spreads.map((s, i) => (
            <button
              key={s.label}
              type="button"
              className={styles.dot}
              aria-current={i === page ? 'page' : undefined}
              aria-label={`Go to page ${i + 1} of ${spreads.length}`}
              onClick={() => go(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <button type="button" className={styles.btn} onClick={() => go(page + 1)} disabled={page === last}>
          Next
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className={styles.chev}>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </nav>
      <p className={styles.copyright}>{c.sheet.copyright}</p>

      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label={`Scintillart ${open}`}
        onClose={() => opener.current?.focus()}
        onClick={(e) => e.target === e.currentTarget && closeViewer()}
      >
        <div className={styles.viewStage}>
          <img className={styles.large} src={src(open)} alt={`Scintillart ${open}`} draggable={false} />
        </div>
        <p className={styles.wm}>© Igor Świeczak / Scintillart · for selection only</p>
        <div className={styles.bar}>
          <button type="button" className={styles.btn} onClick={() => show(open - 1)} aria-label="Previous photograph">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className={styles.chev}>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <span className={styles.viewTitle}>Scintillart {open}</span>
          <button type="button" className={styles.btn} onClick={() => show(open + 1)} aria-label="Next photograph">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className={styles.chev}>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <button type="button" className={styles.btn} aria-pressed={picked.includes(open)} onClick={() => toggle(open)}>
            <span className={styles.inlineHeart}>
              <Heart />
            </span>
            {picked.includes(open) ? 'Selected' : 'Select'}
          </button>
          <button type="button" className={styles.btn} onClick={closeViewer}>
            Close
          </button>
        </div>
      </dialog>
    </main>
  )
}
