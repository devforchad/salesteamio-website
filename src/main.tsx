import { FormEvent, ReactNode, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './site.css'
import './home.css'
import { ArrowIcon } from './arrow'
import { parseBookingUrl } from './booking'
import { contactEmail, DEFAULT_FORM_ENDPOINT, sendContact } from './contact'
import { BrandMark, LINKEDIN_URL, SiteFooter, SiteHeader } from './layout'

type FormStatus = 'idle' | 'submitting' | 'success' | 'error' | 'mailto'

function useContactForm() {
  const [status, setStatus] = useState<FormStatus>('idle')
  const submitting = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) { form.reportValidity(); return }
    if (submitting.current) return
    const data = new FormData(form)
    if (data.get('website')) { setStatus('success'); return }
    const endpoint = import.meta.env.VITE_FORM_ENDPOINT?.trim() || DEFAULT_FORM_ENDPOINT
    if (!endpoint) {
      setStatus('mailto')
      const subject = encodeURIComponent(`Systems audit request — ${data.get('name')}`)
      const body = encodeURIComponent(`Name: ${data.get('name')}\nCompany: ${data.get('company') ?? ''}\nEmail: ${data.get('email')}\n\nWhat needs attention:\n${data.get('message')}`)
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`
      return
    }
    submitting.current = true
    setStatus('submitting')
    try {
      await sendContact({
        name: data.get('name'),
        email: data.get('email'),
        company: data.get('company') ?? '',
        message: data.get('message'),
        website: data.get('website'),
      }, endpoint)
      setStatus('success')
    } catch {
      setStatus('error')
    } finally {
      submitting.current = false
    }
  }

  return { status, submit }
}


const bookingUrl = parseBookingUrl(import.meta.env.VITE_BOOKING_URL)
const CONTACT_LABEL = 'Tell Chad what’s breaking'
const SW_DEMO = 'https://demo.salesteamio.com/supple-warriors-sms-agent'

const handoff = ['Inquiry', 'Captured in CRM', 'Owner assigned', 'Follow-up queued', 'Exception to Chad / your team']

const icons: Record<string, ReactNode> = {
  owner: <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="11" r="5" /><path d="M6 27c1-5.5 5-8.5 10-8.5s9 3 10 8.5" /><path d="M24.5 4.5v5M22 7h5" /></svg>,
  memory: <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="11" /><path d="M16 9v7l4.5 3" /><path d="M4 4l5 5" strokeDasharray="1.5 3" /></svg>,
  numbers: <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M5 25V9M5 25h22" /><path d="M10 21l5-6 4 3 7-9" /><path d="M24 9h2v2" strokeDasharray="2 2.5" /></svg>,
}

const problems = [
  { icon: 'owner', title: 'No clear owner', text: 'Form or ad leads land, but no rep is accountable for the next step.', fix: 'Routing rules' },
  { icon: 'memory', title: 'Follow-up lives in heads', text: 'A busy day interrupts the sequence and nobody sees what was missed.', fix: 'Automated next actions' },
  { icon: 'numbers', title: "Numbers don't reconcile", text: 'The CRM says one thing; payments, calendars or reports say another.', fix: 'Traceable reporting' },
]

const services = [
  { title: 'CRM foundations', text: 'Pipelines, fields, cleanup and rep views that match how you sell.', items: ['Pipelines, stages and ownership rules', 'Cleanup and the views reps actually open'] },
  { title: 'Lead-to-rep handoffs', text: 'Capture, assignment, speed-to-lead alerts, follow-up and escalation.', items: ['Assignment and speed-to-lead alerts', 'Follow-up and escalation rules'] },
  { title: 'AI and automation', text: 'SMS setters and reactivation, integrations and human handoff rules.', items: ['AI SMS setter and reactivation flows', 'Integrations with a person stepping in'] },
  { title: 'Reporting and portals', text: 'Payment-to-rep attribution, KPI dashboards and sales-commission or pay portals.', items: ['Payment-to-rep attribution', 'KPI dashboards and pay portals'] },
]

const supporting = [
  { label: 'Business lending', title: 'Intake to lender submission', text: 'Connected intake, CRM, document collection, review and lender submission into one trackable flow.' },
  { label: 'Sales floor', title: 'Clear queues and ownership', text: 'Designed ownership rules, rep queues and appointment handoffs so the next action is visible.' },
]

// One compact entry per public demo. Add or remove a card with a one-line edit.
// Image: a 4:3 WebP from scripts/demo-thumbs.mjs; omit it to show a typographic card.
// Home 'Try the kind of work I build' section is hidden for now (Chad, Dec 2026). Set true to bring it back.
const SHOW_DEMOS = false

type Demo = { title: string; description: string; url: string; image?: string; alt?: string }
const demos: Demo[] = [
  {
    title: 'Standing herb garden storefront',
    description: 'Demo storefront and request flow',
    url: 'https://demo.salesteamio.com/pitton/',
    image: '/assets/demo-pitton.webp',
    alt: 'Screenshot of the Pitton Woodworks demo storefront: the headline “A standing herb garden, built by hand, one at a time.” beside a photo of a handmade wooden herb garden.',
  },
]

const steps = [
  { title: 'Trace the real lead', text: 'Find the handoffs, delays and edge cases across your current tools.', output: 'Process map' },
  { title: 'Agree on the rules', text: 'Set ownership, timing, data and human-approval points.', output: 'System blueprint' },
  { title: 'Build and test', text: 'Configure the systems and test the unhappy paths before rollout.', output: 'Tested workflow' },
  { title: 'Hand over and improve', text: 'Document, train and decide what needs monitoring.', output: 'Operating playbook' },
]

function Confirmation() {
  return <div className="form-confirmation" role="status"><h3>Thanks for reaching out.</h3><p>I’ll follow up by email.</p></div>
}

function FormMessage({ status, className }: { status: FormStatus; className?: string }) {
  const cls = className ? `form-status ${className}` : 'form-status'
  if (status === 'error') return <p className={cls} role="alert">Your request wasn’t sent. Please try again, or email me directly at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
  if (status === 'mailto') return <p className={cls} role="status">Opening your email app with this message ready to send. If nothing opened, email me directly at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
  return null
}

// Appears only when VITE_BOOKING_URL is a valid https URL. Never replaces the form.
function BookCall({ className }: { className: string }) {
  if (!bookingUrl) return null
  return <a className={className} href={bookingUrl} target="_blank" rel="noopener noreferrer">Book a call <span aria-hidden="true">↗</span><span className="sr"> (opens in a new tab)</span></a>
}

function ContactForm() {
  const { status, submit } = useContactForm()
  if (status === 'success') return <Confirmation />
  const sending = status === 'submitting'
  return <form className="form" onSubmit={submit}>
    <div className="field"><label htmlFor="c-name">Name</label><input id="c-name" name="name" autoComplete="name" required /></div>
    <div className="field"><label htmlFor="c-email">Work email</label><input id="c-email" name="email" type="email" autoComplete="email" required /></div>
    <div className="field wide"><label htmlFor="c-company">Company <span>optional</span></label><input id="c-company" name="company" autoComplete="organization" /></div>
    <div className="field wide"><label htmlFor="c-msg">What needs attention?</label><textarea id="c-msg" name="message" rows={5} required placeholder="Your tools, your team size, and what keeps going wrong."></textarea></div>
    <div className="form-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <div className="wide form-actions">
      <button className="btn btn-light" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send to Chad'}</button>
      <p className="fine"><a className="privacy-link" href="/privacy/">Privacy</a></p>
    </div>
    <FormMessage status={status} className="wide" />
  </form>
}

function DemoCard({ demo, feature = false }: { demo: Demo; feature?: boolean }) {
  return <article className={`card demo card-lift${feature ? ' demo-feature' : ''}`}>
    {demo.image
      ? <img className="demo-shot" src={demo.image} width="800" height="600" alt={demo.alt ?? ''} loading="lazy" decoding="async" />
      : <div className="demo-shot demo-shot-type" aria-hidden="true"><BrandMark /><span>{demo.title}</span></div>}
    <div className="demo-body">
      <h3><a className="demo-link" href={demo.url} target="_blank" rel="noopener noreferrer">{demo.title} <span aria-hidden="true">↗</span><span className="sr"> (opens in a new tab)</span></a></h3>
      <p>{demo.description}</p>
      {feature && <a className="btn demo-open" href={demo.url} target="_blank" rel="noopener noreferrer">Open the demo <span aria-hidden="true">↗</span><span className="sr"> (opens in a new tab)</span></a>}
    </div>
  </article>
}

function App() {
  return <>
    <SiteHeader isHome />
    <main id="main">

      {/* 1 · HERO */}
      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">CRM · LEAD ROUTING · SALES AUTOMATION</p>
            <h1 id="hero-title">Every lead needs an owner. Every follow-up needs a system.</h1>
            <p className="lede">I’m Chad Pitton. I build the CRM, routing, follow-up and reporting that keep your sales team moving—and make sure a person knows when to step in.</p>
            <div className="hero-actions">
              <a className="btn" href="#contact">{CONTACT_LABEL}</a>
              <BookCall className="btn btn-secondary" />
              <a className="link-quiet" href="#work"><span>See the work</span><ArrowIcon dir="down" /></a>
            </div>
          </div>
          <figure className="handoff">
            <figcaption className="handoff-label">Illustrative handoff</figcaption>
            <ol>
              {handoff.map((step, i) => <li key={step} className={i === 2 ? 'is-active' : i === 4 ? 'is-exception' : undefined}>{step}</li>)}
            </ol>
            <p className="handoff-note">The workflow is tailored to your tools and sales process.</p>
          </figure>
        </div>
        <div className="hero-strap"><div className="container"><p>Build in your tools · Test the edge cases · Leave a playbook</p></div></div>
      </section>

      {/* 2 · PROBLEMS */}
      <section className="section" id="problems" aria-labelledby="problems-title">
        <div className="container">
          <div className="section-head"><h2 id="problems-title">Where good leads get stuck.</h2></div>
          <div className="grid grid-3">
            {problems.map(p => <article className="card problem" key={p.title}>
              <span className="icon">{icons[p.icon]}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <p className="micro">{p.fix}</p>
            </article>)}
          </div>
        </div>
      </section>

      {/* 3 · SERVICES */}
      <section className="section section-alt" id="services" aria-labelledby="services-title">
        <div className="container">
          <div className="section-head"><h2 id="services-title">What I can build with you.</h2></div>
          <div className="grid grid-2">
            {services.map(s => <article className="card service" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul className="ticks">{s.items.map(item => <li key={item}>{item}</li>)}</ul>
            </article>)}
          </div>
          <p className="tools">Close · HubSpot · GoHighLevel · n8n · Zapier · Stripe</p>
          <div className="services-foot">
            <p>Need the site as well? I build lead-capture websites for local service businesses and connect the form to what happens next.</p>
            <a className="btn" href="#contact">{CONTACT_LABEL}</a>
          </div>
        </div>
      </section>

      {/* 4 · SELECTED WORK */}
      <section className="section" id="work" aria-labelledby="work-title">
        <div className="container">
          <div className="section-head"><h2 id="work-title">Working systems, not a slide deck.</h2></div>
          <div className="work-grid">
            <article className="card work-lead">
              <p className="tag">Selected work</p>
              <h3>I run Supple Warriors’ sales systems and built their AI setter.</h3>
              <p>I connect Close and Stripe for payment-linked attribution and built an AI SMS setter that hands conversations to a person when needed.</p>
              <div>
                <a className="btn btn-secondary" href={SW_DEMO} target="_blank" rel="noopener noreferrer">Try the AI setter demo <span aria-hidden="true">↗</span><span className="sr"> (opens in a new tab)</span></a>
                <p className="fine">Production-instruction AI model; example conversations use fictional leads.</p>
              </div>
            </article>
            {supporting.map(w => <article className="card work-small" key={w.title}>
              <p className="tag">{w.label}</p>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </article>)}
          </div>
        </div>
      </section>

      {/* 5 · DEMOS (hidden while SHOW_DEMOS is false) */}
      {SHOW_DEMOS && <section className="section section-alt" id="demos" aria-labelledby="demos-title">
        <div className="container">
          <div className="section-head"><h2 id="demos-title">Try the kind of work I build.</h2></div>
          <div className={`demo-grid${demos.length === 1 ? ' demo-grid-single' : ''}`}>
            {demos.map(d => <DemoCard demo={d} key={d.url} feature={demos.length === 1} />)}
          </div>
        </div>
      </section>}

      {/* 6 · METHOD */}
      <section className={SHOW_DEMOS ? 'section' : 'section section-alt'} id="method" aria-labelledby="method-title">
        <div className="container">
          <div className="section-head"><h2 id="method-title">Map it. Build it. Make it yours.</h2></div>
          <ol className="steps">
            {steps.map((s, i) => <li key={s.title}>
              <span className="step-num">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <p className="output"><span>Output</span>{s.output}</p>
            </li>)}
          </ol>
          <p className="method-note">Scope and ongoing support are agreed for each project.</p>
        </div>
      </section>

      {/* 7 · FOUNDER */}
      <section className={SHOW_DEMOS ? 'section section-alt' : 'section'} id="about" aria-labelledby="about-title">
        <div className="container about">
          <div className="about-text">
            <h2 id="about-title">The person who scopes it builds it.</h2>
            <p className="lede">Sales Team IO is me, Chad Pitton. I handle discovery, mapping, build, testing and handoff. I work across CRM, automation and the sales floor, and I’d rather fix the real handoff than sell you another tool.</p>
            <p className="about-meta">Based in Florida · US Eastern time</p>
            <p className="about-links"><a className="link" href={`mailto:${contactEmail}`}>{contactEmail}</a><a className="link" href={LINKEDIN_URL}>LinkedIn</a></p>
          </div>
          <div className="about-panel on-dark" aria-hidden="true">
            <BrandMark tone="light" />
            <p className="about-name">Chad Pitton</p>
            <p className="about-role">Sales Team IO</p>
            <ul><li>Discovery</li><li>Mapping</li><li>Build</li><li>Testing</li><li>Handoff</li></ul>
          </div>
        </div>
      </section>

      {/* 8 · CONTACT */}
      <section className="section contact" id="contact" aria-labelledby="contact-title">
        <div className="container">
          <div className="contact-panel on-dark">
            <div className="contact-invite">
              <h2 id="contact-title">Tell me where the handoff breaks.</h2>
              <p className="lede">A few lines about your tools, your team and what keeps going wrong are enough to start.</p>
              <p className="mail">Prefer email? <a href="mailto:chad@salesteamio.com">chad@salesteamio.com</a></p>
              <BookCall className="btn btn-outline-light" />
            </div>
            <div className="contact-form"><ContactForm /></div>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter isHome />
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
