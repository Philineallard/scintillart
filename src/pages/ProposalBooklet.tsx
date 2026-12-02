import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Logotype } from '../components/Logotype'
import { brand } from '../content/brand'
import type { ArrivalImage, ArrivalItem } from '../content/arrival'
import type { Proposal } from '../content/proposal'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import styles from './ProposalBooklet.module.css'

const base = import.meta.env.BASE_URL
/** The booklet is drawn at this size and scaled to fit; phones get the spreads stacked. */
const W = 1120
const H = 800
const STACK = '(max-width: 760px)'
/** Photographs per contact-sheet spread: 32 (8 × 4) when they all fit, else 40 (10 × 4). */
const layoutFor = (total: number) => (total <= 32 ? { per: 32, cols: 8 } : { per: 40, cols: 10 })

/** Photographs are for viewing only: no dragging them out of the page. */
function Photo({ dir, image, className, eager = false }: { dir: string; image: ArrivalImage; className?: string; eager?: boolean }) {
  return (
    <img
      className={[styles.photo, className].filter(Boolean).join(' ')}
      src={`${base}${dir}/${image.slug}.webp`}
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

type SheetProps = {
  p: Proposal
  numbers: number[]
  label: string
  cols: number
  picked: number[]
  toggle: (n: number) => void
  onOpen: (n: number, e: MouseEvent<HTMLButtonElement>) => void
}

/** One spread of the numbered contact sheet, with the selection bar. */
function Sheet({ p, numbers, label, cols, picked, toggle, onOpen }: SheetProps) {
  const s = p.sheet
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
          <p className={styles.label}>{label}</p>
          <h2 className={styles.heading}>
            Scintillart {numbers[0]} to {numbers[numbers.length - 1]}
          </h2>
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
      <ul className={styles.grid} style={{ ['--cols' as string]: cols }}>
        {numbers.map((n) => {
          const on = picked.includes(n)
          return (
            <li key={n} className={styles.cell} data-picked={on ? '' : undefined}>
              <button type="button" className={styles.open} onClick={(e) => onOpen(n, e)} aria-label={`Open Scintillart ${n}`}>
                <img
                  className={styles.thumb}
                  src={`${base}${p.dir}/scintillart-${n}-thumb.webp`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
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
 * A client proposal (/collaboration-proposal-…) as a booklet of spreads you page through
 * (Previous / Next, dots, arrow keys), the same layout as the Scintillart portfolio booklet.
 * After "Your selection" come the numbered contact sheets (Scintillart 1 to N), one or more
 * spreads. On phones the spreads stack into one scroll. Reachable by link only (noindex).
 * Right-click, dragging, saving and printing are blocked as a deterrent; screenshots can't be.
 */
export default function ProposalBooklet({ p }: { p: Proposal }) {
  useDocumentTitle(p.docTitle)
  const total = p.sizes.length
  const { per, cols } = layoutFor(total)
  const src = (n: number) => `${base}${p.dir}/scintillart-${n}.webp`

  const [page, setPage] = useState(0)
  const [scale, setScale] = useState(1)
  const [picked, setPicked] = useState<number[]>([])
  const [open, setOpen] = useState(1)
  const stage = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(p.store) ?? '[]')
      if (Array.isArray(saved)) setPicked(saved.filter((n) => Number.isInteger(n) && n >= 1 && n <= total))
    } catch {
      /* no storage: the selection simply isn't remembered */
    }
  }, [p.store, total])

  const toggle = useCallback(
    (n: number) => {
      setPicked((prev) => {
        const next = prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)
        try {
          localStorage.setItem(p.store, JSON.stringify(next))
        } catch {
          /* ignore */
        }
        return next
      })
    },
    [p.store],
  )

  const show = (n: number) => setOpen(((n - 1 + total) % total) + 1)
  const openViewer = (n: number, e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget
    setOpen(n)
    dialog.current?.showModal()
  }
  const closeViewer = () => dialog.current?.close()

  const sheets = Array.from({ length: Math.ceil(total / per) }, (_, i) =>
    Array.from({ length: Math.min(per, total - i * per) }, (_, j) => i * per + j + 1),
  )

  const spreads: { key: string; label: string; body: ReactNode; className?: string }[] = [
    {
      key: 'cover',
      label: 'Cover',
      body: (
        <>
          <Photo dir={p.dir} image={p.heroImage} className={styles.half} eager />
          <div className={`${styles.half} ${styles.cover} ${styles.paper}`}>
            <p className={styles.label}>{p.eyebrow}</p>
            <div className={styles.brandBlock}>
              <span className={styles.wordmark}>
                <Logotype />
              </span>
              <p className={styles.line}>{p.line}</p>
            </div>
            <div className={styles.brandBlock}>
              <span className={styles.rule} />
              <h1 className={styles.coverTitle} tabIndex={-1} data-route-heading="">
                {p.title}
              </h1>
              <p className={styles.body}>{p.intro}</p>
            </div>
            <p className={styles.label}>{p.disciplines}</p>
          </div>
          <Fold />
        </>
      ),
    },
    {
      key: 'about',
      label: p.about.label,
      className: styles.reverse,
      body: (
        <>
          <Text label={`01   ${p.about.label}`} title={p.about.title}>
            {p.about.body.map((t) => (
              <p key={t} className={styles.body}>
                {t}
              </p>
            ))}
          </Text>
          <Photo dir={p.dir} image={p.about.image} className={styles.half} />
          <Fold />
        </>
      ),
    },
    {
      key: 'story',
      label: p.story.label,
      body: (
        <>
          <Photo dir={p.dir} image={p.story.image} className={styles.half} />
          <Text label={`02   ${p.story.label}`} title={p.story.title}>
            <p className={styles.body}>{p.story.body}</p>
            <Items items={p.story.moments} />
          </Text>
          <Fold />
        </>
      ),
    },
    {
      key: 'pair',
      label: 'Photographs',
      className: `${styles.two} ${styles.paper}`,
      body: (
        <>
          {p.spread.images.map((image) => (
            <Photo key={image.slug} dir={p.dir} image={image} className={styles.pairPhoto} />
          ))}
          <p className={styles.credit}>{p.spread.credit}</p>
          <Fold />
        </>
      ),
    },
    {
      key: 'selection',
      label: p.selection.label,
      className: styles.reverse,
      body: (
        <>
          <Text label={`03   ${p.selection.label}`} title={p.selection.title}>
            <p className={styles.body}>{p.selection.body}</p>
            <Items items={p.selection.steps} />
          </Text>
          <Photo dir={p.dir} image={p.selection.image} className={styles.half} />
          <Fold />
        </>
      ),
    },
    ...sheets.map((numbers, i) => ({
      key: `sheet-${i}`,
      label: sheets.length > 1 ? `${p.sheet.label}, ${i + 1} of ${sheets.length}` : p.sheet.label,
      body: (
        <Sheet
          p={p}
          numbers={numbers}
          label={sheets.length > 1 ? `${p.sheet.label}   ${i + 1} / ${sheets.length}` : p.sheet.label}
          cols={cols}
          picked={picked}
          toggle={toggle}
          onOpen={openViewer}
        />
      ),
    })),
    {
      key: 'create',
      label: p.create.label,
      className: styles.reverse,
      body: (
        <>
          <Text label={`04   ${p.create.label}`} title={p.create.title}>
            <Items items={p.create.items} />
            <p className={styles.note}>{p.create.note}</p>
          </Text>
          <Photo dir={p.dir} image={p.create.image} className={styles.half} />
          <Fold />
        </>
      ),
    },
    {
      key: 'evening',
      label: 'Evening',
      className: styles.wide,
      body: <Photo dir={p.dir} image={p.evening} className={styles.full} />,
    },
    {
      key: 'closing',
      label: p.closing.label,
      body: (
        <>
          <Text label={`05   ${p.closing.label}`} title={p.closing.title}>
            {p.closing.body.map((t) => (
              <p key={t} className={styles.body}>
                {t}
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
            <p className={styles.label}>{p.closing.names}</p>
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
        if (e.key === 'ArrowLeft') setOpen((n) => ((n - 2 + total) % total) + 1)
        if (e.key === 'ArrowRight') setOpen((n) => (n % total) + 1)
        return
      }
      if (window.matchMedia(STACK).matches) return
      if (e.key === 'ArrowLeft') go(page - 1)
      if (e.key === 'ArrowRight') go(page + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, page, total])

  return (
    <main className={styles.page} onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
      <div className={styles.stage} ref={stage} style={{ ['--k' as string]: scale }}>
        <div className={styles.deck}>
          {spreads.map((s, i) => (
            <section
              key={s.key}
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
              key={s.key}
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
      <p className={styles.copyright}>{p.sheet.copyright}</p>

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
