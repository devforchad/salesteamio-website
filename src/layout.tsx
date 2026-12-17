import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import './site.css'
import { contactEmail } from './contact'

export const LINKEDIN_URL = 'https://linkedin.com/in/chadpitton'
export const TAGLINE = 'CRM, lead routing and sales automation'

// Which secondary route the current page is, for aria-current.
export type Current = 'client-engine' | 'kit'

// Home keeps bare #anchors; every other page points the shared nav at home.
const home = (isHome: boolean, id: string) => `${isHome ? '' : '/'}#${id}`

const sections = (isHome: boolean) => [
  { href: home(isHome, 'services'), label: 'Services' },
  { href: home(isHome, 'work'), label: 'Work' },
  { href: home(isHome, 'method'), label: 'How it works' },
  { href: home(isHome, 'about'), label: 'About' },
]

const CONTACT_LABEL = 'Tell Chad what’s breaking'

export function BrandMark({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const ink = tone === 'dark' ? '#10263B' : '#F3F8FB'
  return <svg className="brand-mark" viewBox="20 20 472 472" width="36" height="36" aria-hidden="true" focusable="false"><g transform="translate(256 256)"><g stroke={ink} strokeWidth="20" strokeLinecap="round" fill="none"><path d="M-52 -52 L-140 -140" /><path d="M52 -52 L140 -140" /><path d="M-52 52 L-140 140" /><path d="M52 52 L140 140" /></g><g fill={ink}><circle cx="-140" cy="-140" r="37.6" /><circle cx="140" cy="-140" r="37.6" /><circle cx="-140" cy="140" r="37.6" /><circle cx="140" cy="140" r="37.6" /></g><path fill={ink} d="M-58 -58 Q0 -24.6 58 -58 Q24.6 0 58 58 Q0 24.6 -58 58 Q-24.6 0 -58 -58 Z" /><g fill="#35adf2"><circle cx="0" cy="-140" r="35" /><circle cx="0" cy="140" r="35" /><circle cx="-140" cy="0" r="35" /><circle cx="140" cy="0" r="35" /></g></g></svg>
}

export function Lockup({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return <><BrandMark tone={tone} /><span className="brand-word">SALES TEAM <b>IO</b></span></>
}

const focusable = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter(el => el.offsetParent !== null)

export function SiteHeader({ isHome = false, current, simple = false }: { isHome?: boolean; current?: Current; simple?: boolean }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const nav = sections(isHome)
  const contactHref = home(isHome, 'contact')
  const brandHref = isHome ? '#top' : '/'

  const unlock = () => document.documentElement.classList.remove('menu-open')
  // Closing from a link must release the scroll lock before the browser follows the anchor.
  const close = (restoreFocus = true) => { setOpen(false); unlock(); if (restoreFocus) button.current?.focus() }

  useEffect(() => {
    if (!open) return
    document.documentElement.classList.add('menu-open')
    panel.current?.querySelector<HTMLElement>('.menu-close')?.focus()
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => { if (wide.matches) close(false) }
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') close() }
    wide.addEventListener('change', onWide)
    document.addEventListener('keydown', onKey)
    return () => { wide.removeEventListener('change', onWide); document.removeEventListener('keydown', onKey); unlock() }
  }, [open])

  // Keep Tab and Shift+Tab inside the open menu.
  function trap(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || !panel.current) return
    const items = focusable(panel.current)
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  const aria = (page: Current) => current === page ? 'page' as const : undefined

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="container header-bar">
        <a className="brand" href={brandHref} aria-label={isHome ? 'Sales Team IO, back to top' : 'Sales Team IO, home'}><Lockup /></a>
        {simple
          ? <a className="btn btn-secondary btn-compact header-back" href="/">Back to home</a>
          : <>
            <nav className="primary-nav" aria-label="Primary">
              {nav.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
            </nav>
            <div className="header-actions">
              <nav className="secondary-nav" aria-label="Offers">
                <a href="/client-engine/" aria-current={aria('client-engine')}>Client Engine</a>
                <a href="/kit/" aria-current={aria('kit')}>Kit</a>
              </nav>
              <a className="btn btn-compact" href={contactHref}>{CONTACT_LABEL}</a>
            </div>
            <button ref={button} className="menu-button" type="button" aria-expanded={open} aria-controls="site-menu" aria-label="Open menu" onClick={() => setOpen(true)}>
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </>}
      </div>

      {!simple && <div id="site-menu" className="menu" hidden={!open} role="dialog" aria-modal="true" aria-label="Site menu" onKeyDown={trap}>
        <div className="menu-backdrop" aria-hidden="true" onClick={() => close()} />
        <div className="menu-panel" ref={panel}>
          <div className="menu-top">
            <a className="brand" href={brandHref} aria-label="Sales Team IO" onClick={() => close(false)}><Lockup /></a>
            <button className="menu-close" type="button" aria-label="Close menu" onClick={() => close()}>
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <nav className="menu-links" aria-label="Menu">
            {nav.map(l => <a key={l.href} href={l.href} onClick={() => close(false)}>{l.label}</a>)}
          </nav>
          <nav className="menu-more" aria-label="More from Sales Team IO">
            <p>For coaches and creators</p>
            <a href="/client-engine/" aria-current={aria('client-engine')} onClick={() => close(false)}>Client Engine</a>
            <a href="/kit/" aria-current={aria('kit')} onClick={() => close(false)}>Creator Funnel Kit</a>
          </nav>
          <a className="btn" href={contactHref} onClick={() => close(false)}>{CONTACT_LABEL}</a>
        </div>
      </div>}
    </header>
  </>
}

export function SiteFooter({ isHome = false }: { isHome?: boolean }) {
  return <footer className="site-footer">
    <div className="container footer-grid">
      <div className="footer-about">
        <a className="brand" href={isHome ? '#top' : '/'} aria-label="Sales Team IO, home"><Lockup tone="light" /></a>
        <p>{TAGLINE} · Chad Pitton</p>
        <p className="footer-contact">
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          <a href={LINKEDIN_URL}>LinkedIn</a>
        </p>
      </div>
      <nav className="footer-col" aria-label="Footer sections">
        <p className="footer-title">On this site</p>
        {sections(isHome).map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
        <a href={home(isHome, 'contact')}>Contact</a>
      </nav>
      <nav className="footer-col" aria-label="Footer links">
        <p className="footer-title">More</p>
        <a href="/client-engine/">Client Engine</a>
        <a href="/kit/">Creator Funnel Kit</a>
        <a href="/privacy/">Privacy</a>
        <a href="/terms/">Terms</a>
      </nav>
    </div>
    <div className="container footer-base"><p>© {new Date().getFullYear()} Sales Team.io LLC</p></div>
  </footer>
}
