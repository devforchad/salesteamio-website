import { createRoot } from 'react-dom/client'
import './site.css'
import './kit.css'
import { FormMessage, Honeypot, normalizeHandle, useFormSubmit } from './forms'
import { Sheet, SiteFooter, SiteHeader, tabStyle, useScrollSpy, type Tab } from './layout'

// Stripe Payment Link for the kit. Empty until Chad creates it in Stripe;
// while empty, the buy buttons scroll to the waitlist form instead.
const KIT_PAYMENT_LINK = import.meta.env.VITE_KIT_PAYMENT_LINK?.trim() || ''

const buyHref = KIT_PAYMENT_LINK || '#waitlist'
const buyLabel = KIT_PAYMENT_LINK ? 'Get the kit for $27 ↗' : 'Join the launch list'

const tabs: Tab[] = [
  { href: '#top', label: 'Overview' },
  { href: '#inside', label: 'What’s inside' },
  { href: '#who', label: 'Who it’s for' },
  { href: '#faq', label: 'FAQ' },
]

// module number, name, what it does
const modules = [
  ['00', 'Start here · 7-day plan', 'A day-by-day plan that takes you from audit to launch in a week.'],
  ['01', 'The 3 leaks audit', 'Score your current setup in 10 minutes and see exactly what to fix first.'],
  ['02', 'Link-in-bio page template', 'A fast, mobile-first opt-in page you can publish free and connect to your email tool.'],
  ['03', 'Lead magnet blueprints', 'Five formats that work for coaches, with outlines you can fill in.'],
  ['04', '5-email welcome sequence', 'Fully written, with brackets to customise and send timing for each email.'],
  ['05', 'Hook bank · 50 hooks', '50 hooks sorted by type, for reels, stories and captions.'],
  ['06', 'DM scripts', 'Openers, follow-ups, objection replies and a keyword DM flow.'],
  ['07', 'AI prompt pack · 12 prompts', '12 copy-paste prompts to write hooks, emails and page copy in your voice.'],
  ['08', 'Tracking sheet', 'The handful of numbers that tell you what’s working.'],
]

const week = [
  ['Day 1', 'Audit your setup'],
  ['Day 2', 'Pick and outline your lead magnet'],
  ['Day 3', 'Publish your page'],
  ['Day 4', 'Load your welcome emails'],
  ['Day 5', 'Plan a week of hooks'],
  ['Days 6–7', 'Launch it in your bio and stories'],
]

const forYou = [
  'You sell coaching, a program, a course or a product',
  'Your bio link is a Linktree or “DM me”',
  'You’d rather set it up yourself than pay an agency',
  'You have an hour a day for a week',
]

const notForYou: React.ReactNode[] = [
  'You don’t have an offer yet',
  <>You want someone to do it for you (that’s <a href="/client-engine/">Client Engine</a>)</>,
  'You’re looking for a guaranteed income number',
]

const faqs: [string, React.ReactNode][] = [
  ['What format is it?', 'A download with simple guides, a ready-to-edit page template and copy-paste scripts. It works on any computer.'],
  ['Do I need any software?', 'Just an email tool you probably already have, like Kit, Mailchimp, Beehiiv or Kajabi. Free plans work.'],
  ['Is there a refund?', 'Yes. Email me within 14 days and I’ll refund you, no questions.'],
  ['Will this guarantee more sales?', 'No. It gives you the system. Results depend on your offer and how much you post.'],
  ['Can you just build it for me?', <>Yes, that’s <a href="/client-engine/">Client Engine</a>.</>],
]

function Head({ n, id, children }: { n: number; id: string; children: React.ReactNode }) {
  return <header className="divider"><h2 id={id}><span className="num">{n}</span> {children}</h2></header>
}

function BuyButton() {
  return <a className="btn" href={buyHref}>{buyLabel}</a>
}

function Waitlist() {
  const { status, submit } = useFormSubmit(data => {
    const handle = normalizeHandle(data.get('instagram'))
    const message = ['[Kit waitlist]', `Instagram: ${handle || 'none'}`].join('\n')
    return {
      company: handle,
      message,
      subject: `Kit waitlist — ${data.get('name')}`,
      body: `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${message}`,
    }
  })
  return <div aria-live="polite" aria-atomic="true">
    {status === 'success'
      ? <div className="quick"><div className="form-confirmation" role="status"><h3>You’re on the list</h3><p>I’ll email you when the kit is live.</p></div></div>
      : <form className="quick" onSubmit={submit}>
        <div className="fld"><label htmlFor="w-name">Name</label><input id="w-name" name="name" required autoComplete="name" /></div>
        <div className="fld"><label htmlFor="w-email">Email</label><input id="w-email" name="email" type="email" required autoComplete="email" /></div>
        <div className="fld"><label htmlFor="w-ig">Instagram handle <span>optional</span></label><input id="w-ig" name="instagram" placeholder="@yourhandle" autoComplete="off" autoCapitalize="none" /></div>
        <Honeypot />
        <div className="quick-actions">
          <button className="btn" type="submit" disabled={status === 'submitting'}>{status === 'submitting' ? 'Adding you…' : 'Join the launch list'}</button>
          <p className="fine"><a href="/privacy/">Privacy</a></p>
        </div>
        <FormMessage status={status} failure="You weren’t added." />
      </form>}
  </div>
}

function App() {
  useScrollSpy('top')
  return <Sheet>
    <SiteHeader tabs={tabs} cta={{ href: buyHref, label: buyLabel }} other={{ href: '/', label: 'Sales teams' }} tagline="Lead systems for coaches and creators" />
    <main>
      {/* 1 · OVERVIEW */}
      <section className="cover" id="top" style={tabStyle(1)} aria-labelledby="cover-title">
        <div className="cover-main">
          <h1 id="cover-title">Stop losing the followers your content already won.</h1>
          <p className="lede">The do-it-yourself version of the 60-Second Lead Loop: a link-in-bio page template, a welcome email sequence, 50 hooks, DM scripts and AI prompts. Set it up in a week, without hiring anyone.</p>
          <div className="buy">
            <BuyButton />
            <a className="link" href="/client-engine/">Want it built for you?</a>
          </div>
          <p className="fine">{KIT_PAYMENT_LINK ? 'One-time $27. Instant download.' : 'Launching shortly. Join the list and get it first at $27.'}</p>
          <p className="fine">Free first: <a className="link" href="/client-engine/#teardown">get a Lead Leak Teardown</a> of your current page.</p>
        </div>
        <aside className="proof" aria-labelledby="week-title">
          <h2 id="week-title">Set up in 7 days</h2>
          <ol className="week">
            {week.map(([day, what]) => <li key={day}><b>{day}</b><span>{what}</span></li>)}
          </ol>
        </aside>
      </section>

      {/* 2 · WHAT'S INSIDE */}
      <section className="chapter" id="inside" style={tabStyle(2)} aria-labelledby="inside-title">
        <Head n={2} id="inside-title">Everything you need, nothing you don’t.</Head>
        <table className="scope modules">
          <thead><tr><th scope="col">No.</th><th scope="col">Module</th><th scope="col">What it does</th></tr></thead>
          <tbody>
            {modules.map(([number, name, what]) => <tr key={number}>
              <td className="no">{number}</td><th scope="row">{name}</th><td>{what}</td>
            </tr>)}
          </tbody>
        </table>
      </section>

      {/* 3 · WHO IT'S FOR */}
      <section className="chapter" id="who" style={tabStyle(3)} aria-labelledby="who-title">
        <Head n={3} id="who-title">Built for creators who already sell something.</Head>
        <div className="fit">
          <div>
            <h3>For you if</h3>
            <ul>{forYou.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
          <div>
            <h3>Not for you if</h3>
            <ul>{notForYou.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        </div>
        <div className="author">
          <h3>Who made this kit</h3>
          <p>I'm Chad Pitton. I've built sales systems for online coaching and education businesses since 2020, and I run the CRM, sales tracking and AI setter for Supple Warriors. This kit is the do-it-yourself version of the Client Engine I build for creators.</p>
          <a className="link" href="https://demo.salesteamio.com/supple-warriors-sms-agent">Demo: the Supple Warriors AI setter ↗</a>
        </div>
      </section>

      {/* 4 · FAQ */}
      <section className="chapter" id="faq" style={tabStyle(4)} aria-labelledby="faq-title">
        <Head n={4} id="faq-title">Questions, answered.</Head>
        <div className="faq">
          {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      {!KIT_PAYMENT_LINK && <section className="chapter waitlist" id="waitlist" style={tabStyle(4)} aria-labelledby="waitlist-title">
        <header className="divider"><h2 id="waitlist-title">Get it first.</h2><p>Join the list and I’ll email you the moment the kit is live.</p></header>
        <Waitlist />
      </section>}
    </main>
    <SiteFooter />
  </Sheet>
}

createRoot(document.getElementById('root')!).render(<App />)
