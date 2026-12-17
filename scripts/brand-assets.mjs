// Regenerate the favicon set and the social card from the vector masters.
// Usage (from repo root): node scripts/brand-assets.mjs
// Needs Playwright (devDependency). Output: public/favicon.svg, favicon-16/32/48/96/192.png,
// favicon.ico (16, 32 and 48 px), apple-touch-icon.png and public/assets/social-card.jpg.
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'

const NAVY = '#10263B'
const font = readFileSync('public/assets/fonts/inter-latin.woff2').toString('base64')
const markLight = readFileSync('assets-src/brand/salesteamio-mark-light.svg', 'utf8')
const markDark = readFileSync('assets-src/brand/salesteamio-mark-dark.svg', 'utf8')

// The mark's inner artwork, without the outer <svg>, so it can be inlined at any size.
const inner = svg => svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<title>.*?<\/title>/s, '').replace(/<!--[\s\S]*?-->/g, '')
const lightArt = inner(markLight) // light strokes: for navy grounds
const darkArt = inner(markDark) // navy strokes: for light grounds

// Browser tab icon. Light tabs and dark tabs both need to read, so the mark sits on its own navy tile.
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" rx="104" fill="${NAVY}"/><g transform="translate(256 256) scale(1.12) translate(-256 -256)">${lightArt}</g></svg>
`
writeFileSync('public/favicon.svg', faviconSvg)

const tile = (size, inset, radius) => `<!doctype html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512"><rect width="512" height="512" rx="${radius}" fill="${NAVY}"/><g transform="translate(256 256) scale(${1 - inset * 2}) translate(-256 -256)">${lightArt}</g></svg></body>`

const lockup = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="150" viewBox="0 0 760 150">
<g transform="translate(75 75) scale(0.27)"><g transform="translate(-256 -256)">${lightArt}</g></g>
<text x="170" y="76" dominant-baseline="central" font-family="Inter" font-size="64" font-weight="800" letter-spacing="-1.5" fill="#F6FAFD">SALES TEAM <tspan fill="#35adf2">IO</tspan></text></svg>`

const card = `<!doctype html><html><head><style>
@font-face{font-family:Inter;src:url('data:font/woff2;base64,${font}') format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:${NAVY};color:#F6FAFD;font-family:Inter;position:relative;overflow:hidden}
.lockup{position:absolute;left:72px;top:64px}
h1{position:absolute;left:72px;top:236px;white-space:nowrap;font-size:70px;line-height:1.12;font-weight:800;letter-spacing:-.045em}
.line{position:absolute;left:72px;bottom:72px;height:60px}
</style></head><body>
<div class="lockup">${lockup}</div>
<h1>Every lead needs an owner.<br>Every follow-up needs a system.</h1>
<svg class="line" viewBox="-10 0 1076 60" width="1076" height="60" fill="none">
<path d="M6 30H1050" stroke="#1475C7" stroke-width="2"/>
<g fill="${NAVY}" stroke="#1475C7" stroke-width="2"><circle cx="6" cy="30" r="9"/><circle cx="270" cy="30" r="9"/><circle cx="534" cy="30" r="9"/><circle cx="798" cy="30" r="9"/></g>
<circle cx="1050" cy="30" r="9" fill="#35adf2"/>
<path d="M798 39V54H1050V39" stroke="#1475C7" stroke-width="2" stroke-dasharray="5 6"/>
</svg></body></html>`

const browser = await chromium.launch()
const shot = async (html, path, w, h, opts = {}) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path, clip: { x: 0, y: 0, width: w, height: h }, ...opts })
  await page.close()
}
await shot(tile(16, 0.02, 80), 'public/favicon-16.png', 16, 16, { omitBackground: true })
await shot(tile(32, 0.02, 80), 'public/favicon-32.png', 32, 32, { omitBackground: true })
for (const n of [48, 96, 192]) await shot(tile(n, 0.02, 80), `public/favicon-${n}.png`, n, n, { omitBackground: true })
await shot(tile(180, 0.12, 0), 'public/apple-touch-icon.png', 180, 180)
await shot(card, 'public/assets/social-card.jpg', 1200, 630, { type: 'jpeg', quality: 92 })
await browser.close()

// favicon.ico: PNG-in-ICO (6-byte ICONDIR, 16-byte ICONDIRENTRY per image, then the PNG bytes).
const icoSizes = [16, 32, 48]
const icoPngs = icoSizes.map(n => readFileSync(`public/favicon-${n}.png`))
const icoHead = Buffer.alloc(6 + 16 * icoSizes.length)
icoHead.writeUInt16LE(0, 0) // reserved
icoHead.writeUInt16LE(1, 2) // type: icon
icoHead.writeUInt16LE(icoSizes.length, 4)
let icoOffset = icoHead.length
icoSizes.forEach((n, i) => {
  const e = 6 + 16 * i
  icoHead.writeUInt8(n, e) // width
  icoHead.writeUInt8(n, e + 1) // height
  icoHead.writeUInt16LE(1, e + 4) // colour planes
  icoHead.writeUInt16LE(32, e + 6) // bits per pixel
  icoHead.writeUInt32LE(icoPngs[i].length, e + 8)
  icoHead.writeUInt32LE(icoOffset, e + 12)
  icoOffset += icoPngs[i].length
})
writeFileSync('public/favicon.ico', Buffer.concat([icoHead, ...icoPngs]))
console.log('wrote favicon.svg, favicon-16/32/48/96/192.png, favicon.ico, apple-touch-icon.png, social-card.jpg')
