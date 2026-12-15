import { createRoot } from 'react-dom/client'
import './site.css'
import './pvb.css'
import { contactEmail as CONTACT_EMAIL } from './contact'
import { Lockup } from './layout'

// /pvbmodernwellness/ is a standalone, unlisted portfolio page: no main-site menu or footer, static HTML for its content.
function PortfolioHeader() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="container header-bar">
        <span className="brand" aria-label="Sales Team IO"><Lockup /></span>
      </div>
    </header>
  </>
}

function PortfolioFooter() {
  return <footer className="c-foot">
    <div className="w-wrap">
      <p>Chad Pitton · Sales Team IO · <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
    </div>
  </footer>
}

createRoot(document.getElementById('site-header')!).render(<PortfolioHeader />)
createRoot(document.getElementById('site-footer')!).render(<PortfolioFooter />)
