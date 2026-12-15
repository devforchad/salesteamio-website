import { createRoot } from 'react-dom/client'
import './site.css'
import './pages.css'
import { SiteFooter, SiteHeader } from './layout'

function App() {
  return <>
    <SiteHeader simple />
    <main id="main">
      <section className="page-hero thanks" aria-labelledby="thanks-title">
        <div className="container page-hero-grid">
          <div className="page-hero-main">
            <h1 className="h1-page" id="thanks-title">Got it. Your teardown is in the queue.</h1>
            <p className="lede">I'll record a 3–5 minute video of your page with the 3 biggest fixes and email it to you within one business day. Keep an eye on your inbox (and the spam folder, just in case).</p>
          </div>
          <aside className="card" aria-labelledby="wait-title">
            <h2 id="wait-title">While you wait</h2>
            <ol className="waiting">
              <li><a className="link" href="https://demo.salesteamio.com/supple-warriors-sms-agent">Watch the AI setter demo</a></li>
              <li><p>Want to start now? The $27 Creator Funnel Kit is the do-it-yourself version. <a className="link" href="/kit/">See the kit</a></p></li>
              <li><p>Questions? Email <a className="link" href="mailto:chad@salesteamio.com">chad@salesteamio.com</a></p></li>
            </ol>
          </aside>
        </div>
      </section>
    </main>
    <SiteFooter />
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
