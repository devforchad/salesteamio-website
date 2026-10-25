import { CSSProperties, ReactNode, useEffect } from 'react'
import './site.css'
import { contactEmail } from './contact'

export type NavLink = { href: string; label: string }
export type Tab = NavLink & { ink?: boolean; current?: boolean }

// Divider-tab colour for the n-th tab. The ink stock is reserved for a
// page's last "contact" tab; a sixth ordinary tab gets its own stock.
export const tabStyle = (n: number, ink = false) =>
  ({ '--tab': `var(--t${ink ? 6 : n === 6 ? 7 : n})` }) as CSSProperties

const HOME_TAGLINE = 'CRM, lead routing and sales automation'

export function SiteHeader({ tabs, cta, other, tagline = HOME_TAGLINE }: {
  tabs: Tab[]
  cta: NavLink
  other: NavLink
  tagline?: string
}) {
  const top = tabs[0].href
  const onPage = top.startsWith('#')
  return <>
    <a className="skip" href={onPage ? top : '#main'}>Skip to content</a>
    <header className="masthead">
      <a className="brand" href={onPage ? top : '/'} aria-label={onPage ? 'Sales Team IO, back to top' : 'Sales Team IO, home'}>
        <svg className="mark" viewBox="0 0 512 512" aria-hidden="true"><g transform="translate(256 256)"><g stroke="currentColor" strokeWidth="20" strokeLinecap="round" fill="none"><path d="M-52 -52 L-140 -140" /><path d="M52 -52 L140 -140" /><path d="M-52 52 L-140 140" /><path d="M52 52 L140 140" /></g><g fill="currentColor"><circle cx="-140" cy="-140" r="37.6" /><circle cx="140" cy="-140" r="37.6" /><circle cx="-140" cy="140" r="37.6" /><circle cx="140" cy="140" r="37.6" /></g><path fill="currentColor" d="M-58 -58 Q0 -24.6 58 -58 Q24.6 0 58 58 Q0 24.6 -58 58 Q-24.6 0 -58 -58 Z" /><g fill="#2f9be0"><circle cx="0" cy="-140" r="35" /><circle cx="0" cy="140" r="35" /><circle cx="-140" cy="0" r="35" /><circle cx="140" cy="0" r="35" /></g></g></svg>
        <span>Sales Team IO</span>
      </a>
      <p className="masthead-meta">{tagline} <span>· Chad Pitton</span></p>
      <nav className="masthead-links" id="primary-navigation" aria-label="Utility">
        <a href={other.href}>{other.label}</a>
        <a className="btn btn-small" href={cta.href}>{cta.label}</a>
      </nav>
    </header>

    {/* Divider tabs: the binder's own navigation. Sticky; the active tab pulls out. */}
    <nav className="tabs" aria-label="Sections">
      {tabs.map((t, i) => <a key={t.href} href={t.href} style={tabStyle(i + 1, t.ink)} className={t.ink ? 'tab-ink' : undefined} aria-current={t.current ? 'page' : undefined}><b>{i + 1}</b><span>{t.label}</span></a>)}
    </nav>
  </>
}

export function SiteFooter() {
  return <footer className="colophon">
    <p className="colophon-brand">Sales Team IO</p>
    <p>Sales Team.io LLC · Systems for sales teams, coaches and creators</p>
    <nav aria-label="Footer">
      <a href="/">Home</a>
      <a href="/client-engine/">Client Engine</a>
      <a href="/kit/">Creator Funnel Kit</a>
      <a href="/privacy/">Privacy</a>
      <a href="/terms/">Terms</a>
      <a href={`mailto:${contactEmail}`}>Email</a>
    </nav>
    <p className="rev">© {new Date().getFullYear()}</p>
  </footer>
}

export function Sheet({ children }: { children: ReactNode }) {
  return <div className="desk"><div className="sheet">{children}</div></div>
}

// Scroll-spy for the divider tabs: the section in view pulls its tab out.
export function useScrollSpy(firstId: string) {
  useEffect(() => {
    const tabs = [...document.querySelectorAll<HTMLAnchorElement>('.tabs a')].filter(a => a.getAttribute('href')?.startsWith('#'))
    const byId = new Map(tabs.map(a => [a.getAttribute('href')!.slice(1), a]))
    const setActive = (id: string) => tabs.forEach(a => {
      const on = a === byId.get(id)
      a.classList.toggle('is-active', on)
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current')
    })
    const io = new IntersectionObserver(entries => {
      const hit = entries.filter(e => e.isIntersecting && byId.has(e.target.id)).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (hit) setActive(hit.target.id)
    }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, .25, .5, 1] })
    document.querySelectorAll('main > section').forEach(s => io.observe(s))
    setActive(firstId)
    return () => io.disconnect()
  }, [firstId])
}
