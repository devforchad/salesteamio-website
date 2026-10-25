import { createRoot } from 'react-dom/client'
import './site.css'
import './thanks.css'
import { Sheet, SiteFooter, SiteHeader, tabStyle, type Tab } from './layout'

const tabs: Tab[] = [
  { href: '/client-engine/', label: 'Client Engine', current: true },
  { href: '/kit/', label: 'Creator Funnel Kit' },
]

function App() {
  return <Sheet>
    <SiteHeader tabs={tabs} cta={{ href: '/kit/', label: 'See the $27 kit' }} other={{ href: '/', label: 'Sales teams' }} tagline="Lead systems for coaches and creators" />
    <main id="main">
      <section className="cover thanks" style={tabStyle(1)} aria-labelledby="thanks-title">
        <div className="cover-main">
          <h1 id="thanks-title">Got it. Your teardown is in the queue.</h1>
          <p className="lede">I'll record a 3–5 minute video of your page with the 3 biggest fixes and email it to you within one business day. Keep an eye on your inbox (and the spam folder, just in case).</p>
        </div>
        <aside className="proof" aria-labelledby="wait-title">
          <h2 id="wait-title">While you wait</h2>
          <ol className="waiting">
            <li><span className="clause">1</span><a className="link" href="https://demo.salesteamio.com/supple-warriors-sms-agent">Watch the AI setter demo</a></li>
            <li><span className="clause">2</span><p>Want to start now? The $27 Creator Funnel Kit is the do-it-yourself version. <a className="link" href="/kit/">See the kit</a></p></li>
            <li><span className="clause">3</span><p>Questions? Email <a className="link" href="mailto:chad@salesteamio.com">chad@salesteamio.com</a></p></li>
          </ol>
        </aside>
      </section>
    </main>
    <SiteFooter />
  </Sheet>
}

createRoot(document.getElementById('root')!).render(<App />)
