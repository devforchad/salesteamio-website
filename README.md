# Sales Team IO website

Static marketing site for Sales Team IO, built with Vite, React, and TypeScript.

## Run locally

```bash
npm install
npm run dev
```

Vite will print the local URL. Use `npm run build` to run the TypeScript build and create the production-ready `dist/` folder. Use `npm run preview` to inspect that production build locally.

`npm test` runs the Playwright suite (it builds and serves the site itself), `npm run lint` runs oxlint and html-validate, and `npm run check` runs all three.

## Contact form

Both forms (home page and Client Engine) validate in the browser, then POST JSON to the n8n webhook `https://n8n.salesteamio.com/webhook/website-contact` (see `src/contact.ts`). The workflow persists each submission to Postgres and then emails it. Set `VITE_FORM_ENDPOINT` to override the endpoint (staging, or another provider). If delivery fails, the form stays filled and shows a direct email link; it never claims delivery before the webhook confirms. A hidden honeypot field, `website`, filters basic bots.

## Booking link (optional)

The primary call to action on every page is the contact form, and it is never replaced. Set `VITE_BOOKING_URL` to a scheduler URL to add a secondary **Book a call ↗** link beside it, in the home hero and the contact panel. The link appears only when the value is a valid `https:` URL (see `src/booking.ts`); it is empty by default, and while it is empty no booking link or promise is shown. The link opens the scheduler in a new tab (`rel="noopener noreferrer"`) and the site never claims a call is booked.

## Home page demos

The "Try the kind of work I build" cards are driven by one small `demos` array in `src/main.tsx` (title, description, URL, image, alt). Add or remove a card with a one-line edit; an entry without an `image` renders as a typographic card. Only the Pitton demo is public for now.

`node scripts/demo-thumbs.mjs` refreshes the thumbnails: it opens each live demo at 1200x900, crops that frame, scales it to 800x600 (4:3) and writes a WebP of at most 60 KB under `public/assets/`. It needs Playwright and ffmpeg with libwebp, and leaves the current thumbnail untouched if a page cannot be reached. Keep its `DEMOS` list in step with the array.

## Brand assets

`node scripts/brand-assets.mjs` regenerates `public/favicon.svg`, `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png` (solid navy, about 12% inset) and the 1200x630 `public/assets/social-card.jpg` from the vector masters in `assets-src/brand/`. It also writes `favicon-48.png`, `favicon-96.png`, `favicon-192.png` and a multi-size `public/favicon.ico` (16, 32, 48 px) so Google Search can pick up a 48px-multiple icon.

## Client Engine page

A second page lives at `https://salesteamio.com/client-engine/`. It sells the Client Engine offer to Instagram coaches and creators.

- Entry: `client-engine/index.html` (second Vite input in `vite.config.ts`)
- Source: `src/client-engine.tsx` and `src/pages.css` (shared with the Kit and thank-you pages)
- Shared form code: `src/contact.ts` (`sendContact`, the default endpoint and the contact email), used by both pages
- Tests: `tests/client-engine.spec.ts`

The application form reuses the `website-contact` n8n endpoint. That workflow accepts only `name`, `email`, `company`, `message` and `website`, so the Instagram handle is sent as `company` and the remaining answers are packed into `message`.

## Kit page

`https://salesteamio.com/kit/` sells The Creator Funnel Kit ($27).

- Entry: `kit/index.html` (Vite input in `vite.config.ts`)
- Source: `src/kit.tsx` and `src/pages.css`
- Tests: `tests/kit.spec.ts`
- Set `VITE_KIT_PAYMENT_LINK` to a Stripe Payment Link to turn the buy buttons into purchase links. While it is empty, the buttons scroll to a launch-list form that posts to the same n8n endpoint.
- Kit files are never stored in this repo (it is public). Delivery is a separate unlisted page.

## Deployment

The site is deployed to GitHub Pages from `main` after the automated checks pass. The production build is generated with `npm run build` and uploaded from `dist/`.

The canonical production URL is `https://salesteamio.com`. GitHub Pages handles the `www` redirect and HTTPS after the custom domain and DNS records have been validated.

## Design notes

- A restrained, founder-led sales-systems studio look. Tokens (canvas `#F7F7F4`, white cards, ink `#10263B`, accent `#1475C7`, 1px `#D7E0E7` lines) and the shared header, drawer menu and footer live in `src/layout.tsx` and `src/site.css`; the home page is `src/main.tsx` and `src/home.css`.
- Inter is self-hosted from `public/assets/fonts/`; nothing loads from third-party hosts.
- Section anchors on home are `#top #problems #services #work #demos #method #about #contact`; other pages point the shared nav at `/#…`.
- `/work/` is an unlisted portfolio page (`noindex`, not in the nav or sitemap). Its content is static HTML in `work/index.html`; `src/work.tsx` only mounts the shared header and footer.
- Keeps the supplied master logo at `assets-src/salesteamio-logo.png`; only resized derivatives are published from `public/assets/`. No third-party logos or assets are included.
- Responsive layouts and reduced-motion support throughout; no sticky call-to-action bar, carousel, tracker or invented proof.
