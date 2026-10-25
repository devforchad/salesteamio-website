import { createRoot } from 'react-dom/client'
import './site.css'
import { Sheet, SiteFooter, SiteHeader, tabStyle, type Tab } from './layout'

type Page = 'privacy' | 'terms'

const email = 'chad@salesteamio.com'
const mail = <a href={`mailto:${email}`}>{email}</a>

const privacy = <>
  <h1>Privacy</h1>
  <p className="updated">Last updated: October 2026</p>

  <h2>Who we are</h2>
  <p>Sales Team.io LLC. Contact: {mail}.</p>

  <h2>What we collect</h2>
  <ul>
    <li>What you type into our forms.</li>
    <li>The IP address and browser details sent with the form.</li>
    <li>Payment details, handled by Stripe. We never see card numbers.</li>
  </ul>

  <h2>How we use it</h2>
  <p>To reply, deliver what you asked for, and send related follow-ups you can unsubscribe from.</p>

  <h2>Where it goes</h2>
  <p>A database on a server we run, plus email to Chad and a push notification to Chad’s phone through a notification service. Stripe processes payments.</p>

  <h2>What we don’t do</h2>
  <p>We don’t sell or rent your data. This site has no advertising cookies today, and if that changes, this page will be updated first.</p>

  <h2>Your rights</h2>
  <p>To have your data deleted, email Chad at {mail}.</p>

  <h2>Retention</h2>
  <p>We keep your data as long as needed to serve you, then delete it.</p>

  <h2>SMS</h2>
  <p>If you add the AI setter, texts go only to people who opted in. Reply STOP to opt out.</p>
</>

const terms = <>
  <h1>Terms</h1>
  <p className="updated">Last updated: October 2026</p>

  <h2>Services</h2>
  <p>Done-for-you builds follow the written proposal and agreement. The guarantee and refund terms are as follows:</p>
  <ul>
    <li><b>Live in 10 business days, or your money back.</b> The clock starts when we have your intake form and assets. Days spent waiting on you, or on carrier approval for SMS, don’t count. If we miss it, you get back everything you paid and keep everything built so far.</li>
    <li><b>30 days of free fixes after launch.</b> If anything we built breaks or doesn’t work as described, we fix it free.</li>
    <li><b>Payment:</b> 50% to start, 50% at launch. Two rounds of revisions.</li>
    <li><b>Cancelling before work starts:</b> full deposit refund. After work starts, the 10-day guarantee above applies.</li>
  </ul>

  <h2>The kit</h2>
  <p>The Creator Funnel Kit is licensed for use in your own business only. No resale or sharing. Refund within 14 days, no questions.</p>

  <h2>No results promised</h2>
  <p>Results depend on your offer, your content and your traffic. We guarantee the system works as described and that you can see exactly where leads come from. We don’t promise leads, sales or revenue.</p>

  <h2>Liability</h2>
  <p>Our liability is capped at the amount you paid.</p>

  <h2>Changes</h2>
  <p>We may update these terms. The date at the top changes when we do.</p>

  <h2>Contact</h2>
  <p>{mail}</p>
</>

const tabs = (page: Page): Tab[] => [
  { href: '/privacy/', label: 'Privacy', current: page === 'privacy' },
  { href: '/terms/', label: 'Terms', current: page === 'terms' },
]

function App({ page }: { page: Page }) {
  return <Sheet>
    <SiteHeader tabs={tabs(page)} cta={{ href: `mailto:${email}`, label: 'Email Chad' }} other={{ href: '/', label: 'Home' }} tagline="Systems for sales teams, coaches and creators" />
    <main id="main">
      <article className="prose" style={tabStyle(page === 'privacy' ? 1 : 2)}>
        {page === 'privacy' ? privacy : terms}
      </article>
    </main>
    <SiteFooter />
  </Sheet>
}

const root = document.getElementById('root')!
createRoot(root).render(<App page={root.dataset.page === 'terms' ? 'terms' : 'privacy'} />)
