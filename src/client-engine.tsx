import { createRoot } from 'react-dom/client'
import './site.css'
import './pages.css'
import { FormMessage, Honeypot, normalizeHandle, useFormSubmit } from './forms'
import { SiteFooter, SiteHeader } from './layout'

// Chad updates this by hand as founding spots are taken (OFFER-V2 §5).
const FOUNDING_SPOTS_LEFT = 10

const SW_DEMO = 'https://demo.salesteamio.com/supple-warriors-sms-agent'

const followerRanges = ['Under 20k', '20k–50k', '50k–100k', '100k–400k', '400k+']
const problems = [
  'Not enough leads from my content',
  'DMs pile up and go cold',
  'Leads don’t book calls',
  'I can’t tell what’s working',
  'Something else',
]

const loop = [
  ['Catch', 'A follower comments a keyword or taps your bio link. A page and an automatic DM turn that interest into a name and email.', 'Opt-in page, lead magnet, comment-keyword DM on the official Meta API'],
  ['Answer', 'Within 60 seconds they get a DM and an email with your booking link, and a text if they asked for one.', 'Instant replies, a short nurture sequence, a new-lead alert on your phone'],
  ['Track', 'Every lead is tagged with the post or hook that brought them in.', 'Tracking per post, a weekly dashboard of leads, calls and sources'],
]

const days = [
  'Free teardown',
  '20-minute call',
  'Proposal and deposit',
  'Intake: your logo, colors, offer, access',
  'Build: days 1–8',
  'Test everything end to end: day 9',
  'Launch and recorded walkthrough: day 10',
]

const faqs: [string, string | React.ReactNode][] = [
  ['Do I need to run paid ads?', 'No. It works with organic content. Ads are an optional add-on.'],
  ['What platform do you build on?', 'Inside Kajabi, ClickFunnels, GoHighLevel or similar if you already use it. Otherwise fast custom pages on your own domain.'],
  ['Do I own everything?', 'Yes. Your domain, accounts, pages and leads. If we stop working together you keep it all.'],
  ['Is the Instagram DM automation safe for my account?', 'It uses Meta’s official API through ManyChat, a Meta business partner. No password sharing, no cold DMs, no bots logging into your account.'],
  ['Who does the work? Do you use AI?', 'I do, personally, with AI tools that make me faster. No hand-offs to junior staff.'],
  ['What if you miss the 10 days?', 'You get back everything you paid and keep the work. Days spent waiting on your assets don’t count.'],
  ['Can you guarantee results?', 'No one honestly can. See the guarantee for what I do promise.'],
  ['What if I don’t have an offer yet?', <>Then this isn’t the right first step. Start with the <a href="/kit/">$27 kit</a>.</>],
  ['Can I cancel?', 'Before work starts, full deposit refund. Engine Care is month-to-month.'],
]

function TeardownForm() {
  const { status, submit } = useFormSubmit(data => {
    const handle = normalizeHandle(data.get('instagram'))
    const bio = String(data.get('biolink') ?? '').trim()
    const problem = String(data.get('problem') ?? '').trim()
    const message = [
      '[Teardown request]',
      `Instagram: ${handle}`,
      `Followers: ${data.get('followers')}`,
      `Sells: ${String(data.get('offer') ?? '').trim()}`,
      `Bio link: ${bio || 'none'}`,
      `Problem: ${problem || 'not given'}`,
      'Consent: yes',
    ].join('\n')
    return {
      company: handle,
      message,
      subject: `Teardown request — ${data.get('name')}`,
      body: `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${message}`,
    }
  }, () => window.location.assign('/client-engine/thanks/'))
  const busy = status === 'submitting' || status === 'success'

  return <form className="card teardown" id="teardown" aria-labelledby="teardown-title" onSubmit={submit}>
    <h2 id="teardown-title">Get a free Lead Leak Teardown</h2>
    <div className="form">
      <div className="field"><label htmlFor="t-ig">Instagram handle</label><input id="t-ig" name="instagram" placeholder="@yourhandle" autoComplete="off" autoCapitalize="none" required /></div>
      <div className="field"><label htmlFor="t-fol">Followers</label>
        <select id="t-fol" name="followers" defaultValue="" required>
          <option value="" disabled>Choose a range</option>
          {followerRanges.map(r => <option key={r}>{r}</option>)}
        </select>
      </div>
      <div className="field wide"><label htmlFor="t-offer">What do you sell?</label><input id="t-offer" name="offer" placeholder="Coaching, a program, a course…" required /></div>
      <div className="field wide"><label htmlFor="t-bio">Link in your bio now <span>optional</span></label><input id="t-bio" name="biolink" type="url" inputMode="url" placeholder="https://" autoComplete="off" /></div>
      <div className="field wide"><label htmlFor="t-prob">Biggest problem right now <span>optional</span></label>
        <select id="t-prob" name="problem" defaultValue="">
          <option value="">Choose one</option>
          {problems.map(p => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="field"><label htmlFor="t-name">Your name</label><input id="t-name" name="name" autoComplete="name" required /></div>
      <div className="field"><label htmlFor="t-email">Email</label><input id="t-email" name="email" type="email" autoComplete="email" required /></div>
      <label className="check wide" htmlFor="t-consent"><input id="t-consent" name="consent" type="checkbox" required /><span>Email me my teardown and occasional follow-ups. Unsubscribe any time. <a href="/privacy/">Privacy</a></span></label>
    </div>
    <Honeypot />
    <div className="form-actions">
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send me my teardown'}</button>
      <p className="fine">A 3–5 minute recorded video of your page with the 3 biggest fixes. Free, within one business day. <a href="/privacy/">Privacy</a></p>
    </div>
    <FormMessage status={status} />
  </form>
}

function Head({ id, children }: { id: string; children: React.ReactNode }) {
  return <div className="section-head"><h2 id={id}>{children}</h2></div>
}

function Packages() {
  return <table className="table packages">
    <caption className="sr">Packages, add-ons and Engine Care</caption>
    <thead><tr><th scope="col">Package</th><th scope="col">What you get</th><th scope="col">Founding price</th></tr></thead>
    <tbody>
      <tr>
        <th scope="row">Lead Capture</th>
        <td>
          <ul className="items">
            <li>Opt-in page on your domain or platform, with your lead magnet written for you</li>
            <li>5-email welcome sequence in your voice, connected to your email tool</li>
            <li>Instant new-lead alert to your phone</li>
            <li>Tracking link per post, so you can see what brings people in</li>
          </ul>
          <a className="link" href="#teardown">Start with a free teardown</a>
        </td>
        <td className="price"><b>$997</b><s aria-label="list price $1,500">$1,500</s></td>
      </tr>
      <tr>
        <th scope="row">Client Engine <span className="rec">Recommended</span></th>
        <td>
          <p className="plus">Everything in Lead Capture, plus the full 60-Second Lead Loop:</p>
          <ul className="items">
            <li>Multi-step funnel: opt-in → short video or quiz → application → booking</li>
            <li>Instagram comment-keyword DM automation on the official Meta API through your ManyChat account</li>
            <li>Instant DM and email reply with your booking link</li>
            <li>10 page variations with 10 different hooks</li>
            <li>7-email nurture sequence</li>
            <li>CRM and calendar wiring with lead source tracking</li>
            <li>A simple weekly dashboard: leads, calls booked, and where they came from</li>
          </ul>
          <a className="link" href="#teardown">Start with a free teardown</a>
        </td>
        <td className="price"><b>$2,500</b><s aria-label="list price $4,000">$4,000</s></td>
      </tr>
      <tr>
        <th scope="row">AI SMS setter</th>
        <td>Texts new leads who opted in, qualifies them, books calls and hands off to you. Carrier approval takes 1–3 weeks and falls outside the 10-day guarantee.</td>
        <td className="price"><b>+$1,500</b></td>
      </tr>
      <tr>
        <th scope="row">Ads Launch Pack</th>
        <td>10 ad scripts and creative briefs, a Meta campaign setup guide and first-campaign structure. Ad spend is paid by you.</td>
        <td className="price"><b>+$1,000</b></td>
      </tr>
      <tr>
        <th scope="row">Engine Care</th>
        <td>$750/month after launch, month-to-month: 5 new hooks or variations, a monthly numbers review, monitoring and fixes. Optional.</td>
        <td className="price"><b>$750</b><span>per month</span></td>
      </tr>
    </tbody>
  </table>
}

function App() {
  return <>
    <SiteHeader current="client-engine" />
    <main id="main">
        {/* 1 · OVERVIEW */}
        <section className="page-hero" id="top" aria-labelledby="cover-title">
          <div className="container page-hero-grid">
            <div className="page-hero-main">
              <h1 className="h1-page" id="cover-title">Every interested follower caught, answered in under a minute, and offered a call.</h1>
              <p className="lede">I'm Chad Pitton. I build the 60-Second Lead Loop for coaches and creators: the page, the DMs, the emails and the tracking that turn your content's attention into booked calls. Live in 10 business days, guaranteed.</p>
              <TeardownForm />
            </div>

            <aside className="card before-after" aria-labelledby="proof-title">
              <h2 id="proof-title">What happens after someone taps your bio link</h2>
              <div className="measure">
                <dl className="pair"><div><dt>Before</dt><dd>Linktree or “DM me”</dd></div><div className="after"><dt>After</dt><dd>Opt-in page + keyword DM</dd></div></dl>
              </div>
              <div className="measure">
                <dl className="pair"><div><dt>Before</dt><dd>Replies hours later</dd></div><div className="after"><dt>After</dt><dd>Reply in under 60 seconds</dd></div></dl>
              </div>
              <div className="measure">
                <dl className="pair"><div><dt>Before</dt><dd>No idea which posts sell</dd></div><div className="after"><dt>After</dt><dd>Every lead tagged to its post</dd></div></dl>
              </div>
              <p className="why">Taking 3 builds per month · {FOUNDING_SPOTS_LEFT} of 10 founding spots left</p>
            </aside>

            <p className="clients"><span>Current work:</span> I run the sales systems for <strong>Supple Warriors</strong>, a mobility coaching business, and have run operations for <strong>eCom Babes</strong> since 2020.</p>
          </div>
        </section>

        {/* 2 · THE LOOP */}
        <section className="section" id="loop" aria-labelledby="loop-title">
          <div className="container">
          <Head id="loop-title">The 60-Second Lead Loop</Head>
          <table className="table">
            <thead><tr><th scope="col">Step</th><th scope="col">What happens</th><th scope="col">What you get</th></tr></thead>
            <tbody>
              {loop.map(([step, what, get]) => <tr key={step}>
                <th scope="row">{step}</th><td>{what}</td><td>{get}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        </section>

        {/* 3 · PACKAGES */}
        <section className="section section-alt" id="packages" aria-labelledby="packages-title">
          <div className="container">
          <Head id="packages-title">Packages</Head>
          <Packages />
          <div className="terms">
            <p>You pay your own tools directly (email platform, ManyChat about $15–25/mo, SMS fees if you add the setter). No markups.</p>
            <p>50% to start, 50% at launch. Two revision rounds. Founding prices are for the first 10 clients, in exchange for an honest review and permission to share results.</p>
            <p>Not ready for done-for-you? <a className="link" href="/kit/">Start with the $27 Creator Funnel Kit</a>.</p>
          </div>
        </div>
        </section>

        {/* 4 · PROOF */}
        <section className="section" id="proof" aria-labelledby="work-title">
          <div className="container">
          <Head id="work-title">Work you can check</Head>
          <ol className="evidence">
            <li>
              <div>
                <h3>Supple Warriors sales systems</h3>
                <p>I run the CRM, Stripe-verified sales attribution and live sales leaderboard for Supple Warriors, a mobility coaching business.</p>
                <p className="stat">$235k+ verified sales tracked (Oct 2026)</p>
                <p className="note">Their funnel was built by another agency. I run the systems behind it.</p>
              </div>
            </li>
            <li>
              <div>
                <h3>Supple Warriors AI SMS setter</h3>
                <p>I built Supple Warriors’ AI SMS setter. Conversations written by the setter from its production instructions, with fictional leads.</p>
                <a className="link" href={SW_DEMO}>Demo: 14 sample conversations ↗</a>
              </div>
            </li>
            <li>
              <div>
                <h3>eCom Babes</h3>
                <p>I’ve run CRM, campaigns, webinars, payments and student onboarding since 2020.</p>
              </div>
            </li>
            <li>
              <div>
                <a className="link" href="https://demo.salesteamio.com/rehab/">Demo build: rehab clinic funnel</a>
              </div>
            </li>
            <li>
              <div>
                <a className="link" href="https://demo.salesteamio.com/med-spa-sms-agent">Demo build: med spa AI receptionist</a>
              </div>
            </li>
          </ol>
          <p className="review">Your review could go here. Founding clients get a lower price in exchange for an honest one.</p>
        </div>
        </section>

        {/* 5 · GUARANTEE */}
        <section className="section section-alt" id="guarantee" aria-labelledby="guarantee-title">
          <div className="container">
          <Head id="guarantee-title">The guarantee</Head>
          <div className="promises">
            <div><h3>Live in 10 business days, or your money back.</h3><p>The clock starts when we have your intake form and assets. Days spent waiting on you, or on carrier approval for SMS, don't count. If we miss it, you get back everything you paid and keep everything built so far.</p></div>
            <div><h3>30 days of free fixes after launch.</h3><p>If anything we built breaks or doesn't work as described, we fix it free.</p></div>
          </div>
          <p className="plain">What I don't guarantee: leads, sales or revenue. Those depend on your offer, content and traffic. I guarantee the system works as described and that you can see exactly where leads come from.</p>

          <div className="process">
            <h3>How the 10 days go</h3>
            <ol className="steps">
              {days.map(d => <li key={d}><div><h4>{d}</h4></div></li>)}
            </ol>
          </div>
        </div>
        </section>

        {/* 6 · FAQ */}
        <section className="section" id="faq" aria-labelledby="faq-title">
          <div className="container">
          <Head id="faq-title">Questions</Head>
          <div className="faq">
            {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
        </section>
    </main>
    <SiteFooter />
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
