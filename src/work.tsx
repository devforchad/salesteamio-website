import { createRoot } from 'react-dom/client'
import './site.css'
import './work.css'
import { SiteFooter, SiteHeader } from './layout'

// /work/ is static HTML for its content; only the shared frame is rendered here.
createRoot(document.getElementById('site-header')!).render(<SiteHeader />)
createRoot(document.getElementById('site-footer')!).render(<SiteFooter />)
