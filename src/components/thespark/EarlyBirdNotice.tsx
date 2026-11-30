import { useEffect, useState } from 'react'
import { thespark } from '../../content/thespark'
import { RegisterButton } from './register'
import styles from './EarlyBirdNotice.module.css'

const KEY = 'scintillart-earlybird-closed'
// Shows 30 seconds after the page opens (Philine, 30 November 2026; was 20 seconds or on scrolling
// past the hero). VITE_EB_DELAY overrides the 30 seconds for testing.
const DELAY_MS = import.meta.env.VITE_EB_DELAY ? Number(import.meta.env.VITE_EB_DELAY) : 30_000

/**
 * A quiet corner notice: early-bird prices for registrations by 6 December, with Register your
 * interest. Look and feel are Philine's. Never shown during pre-render, after the deadline, once
 * closed, or while the panel is open.
 */
export function EarlyBirdNotice({ hidden }: { hidden: boolean }) {
  const n = thespark.earlyBirdNotice
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (Date.now() >= Date.parse(n.until)) return
    try {
      if (localStorage.getItem(KEY)) return
    } catch {
      /* storage unavailable: just show it */
    }
    const until = Date.parse(n.until)
    // Never after the deadline, even on a page left open past midnight on 6 December.
    const t = window.setTimeout(() => {
      if (Date.now() < until) setShow(true)
    }, DELAY_MS)
    const end = until - Date.now()
    const off = end < 2 ** 31 - 1 ? window.setTimeout(() => setShow(false), end) : undefined
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(off)
    }
  }, [n.until])

  const close = () => {
    setShow(false)
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* ignore */
    }
  }

  if (!show || hidden) return null
  return (
    <aside className={styles.notice} aria-label={n.label} data-eb="on">
      <button type="button" className={styles.close} onClick={close} aria-label={n.close}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.4" fill="none" />
        </svg>
      </button>
      <p className={styles.kicker}>{n.kicker}</p>
      <p className={styles.text}>{n.text}</p>
      <RegisterButton className={styles.button}>{thespark.interest.label}</RegisterButton>
    </aside>
  )
}
