/**
 * Popcard — regenerates the brand images derived from the 3D scene and the config:
 *
 *   public/brand/glasses-poster.webp      (920 px, transparent — hero poster & no-WebGL fallback)
 *   public/brand/glasses-poster-640.webp  (640 px variant for phones)
 *   public/brand/og-image.jpg           (1200×630 — link preview on WhatsApp, Facebook, LinkedIn…)
 *   public/brand/apple-touch-icon.png   (180×180 — home-screen icon)
 *
 * Usage:   npm run dev            (in another terminal)
 *          npm run render:assets
 *
 * Uses your installed Google Chrome (or set CHROME_PATH). Requires Node ≥ 22.6.
 */
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import business from '../src/config/business.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const brand = path.join(root, 'public', 'brand')
const DEV_URL = process.env.DEV_URL ?? 'http://localhost:5173'
const CHROME =
  process.env.CHROME_PATH ??
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
  ].find((p) => fs.existsSync(p))

if (!CHROME) throw new Error('Chrome not found — set CHROME_PATH')
fs.mkdirSync(brand, { recursive: true })

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } })

const toWebp = (b64, size) =>
  page.evaluate(
    async ({ b64, size }) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + b64
      await img.decode()
      const c = document.createElement('canvas')
      c.width = c.height = size
      const ctx = c.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, size, size)
      return c.toDataURL('image/webp', 0.86).split(',')[1]
    },
    { b64, size },
  )

// 1. Poster — rendered by the real 3D scene (dev-only route).
console.log('› poster from', `${DEV_URL}/?render=poster`)
await page.goto(`${DEV_URL}/?render=poster`)
await page.waitForSelector('#poster[data-ready="true"]', { timeout: 120_000 })
const png = (await page.locator('#poster').screenshot({ omitBackground: true })).toString('base64')
for (const [file, size] of [['glasses-poster.webp', 920], ['glasses-poster-640.webp', 640]]) {
  fs.writeFileSync(path.join(brand, file), Buffer.from(await toWebp(png, size), 'base64'))
  console.log('  ✓', file)
}

// 2. Open Graph image (link previews): name on the left, the 3D glasses on the right.
const t = business.theme
const posterPng = `data:image/png;base64,${png}`
const mark = fs.readFileSync(path.join(root, 'public', 'favicon.svg'), 'utf8')
const eye = `data:image/svg+xml;base64,${fs.readFileSync(path.join(root, 'public', 'brand', 'logo-eye.svg')).toString('base64')}`
const brandFont = fs.readFileSync(path.join(root, 'node_modules/@fontsource/open-sans/files/open-sans-latin-700-italic.woff2')).toString('base64')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
// Logotype: the first "o" is drawn as the eye, as on the printed card.
const word = business.logo.wordmark.primary
const oi = word.toLowerCase().indexOf('o')
const logotype = oi < 0 ? esc(word) : `${esc(word.slice(0, oi))}<img src="${eye}" style="height:.67em;width:.67em;margin:0 .012em;position:relative;top:.075em;vertical-align:baseline"/>${esc(word.slice(oi + 1))}`
const font = (file) => fs.readFileSync(path.join(root, `node_modules/@fontsource/cormorant-garamond/files/${file}`)).toString('base64')
const fontFaces = [
  ['600', 'normal', 'cormorant-garamond-latin-600-normal.woff2'],
  ['500', 'italic', 'cormorant-garamond-latin-500-italic.woff2'],
]
  .map(([w, st, f]) => `@font-face{font-family:Cormorant;font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${font(f)}) format('woff2')}`)
  .join('') + `@font-face{font-family:Brand;font-weight:700;font-style:italic;src:url(data:font/woff2;base64,${brandFont}) format('woff2')}`
const p = business.profile
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<html><head><style>${fontFaces}</style></head><body style="margin:0;font-family:'Segoe UI Variable Display','Segoe UI',Inter,Helvetica,sans-serif">
<div style="width:1200px;height:630px;position:relative;overflow:hidden;color:#fff;background:radial-gradient(80% 90% at 0% 0%,#2e1c12 0%,${t.navy} 40%,${t.midnight} 85%)">
  <div style="position:absolute;left:0;top:0;bottom:0;width:18px;background:linear-gradient(180deg,${t.accentLight},${t.accent} 35%,${t.royal})"></div>
  <div style="position:absolute;inset:26px 26px 26px 44px;border:1px solid ${t.accent}55;border-radius:22px"></div>
  <div style="position:absolute;right:40px;top:85px;width:520px;height:460px;border-radius:50%;background:radial-gradient(closest-side,${t.accent}50,transparent)"></div>
  <img src="${posterPng}" style="position:absolute;right:20px;top:40px;width:560px;height:560px;object-fit:contain"/>
  <div style="position:absolute;left:84px;top:84px;display:flex;align-items:center;gap:16px">
    <div style="width:56px;height:56px">${mark.replace('<svg ', '<svg width="56" height="56" ')}</div>
    <div style="font-size:15px;letter-spacing:.32em;color:${t.accentLight};font-weight:600;text-transform:uppercase">${esc(business.company.eyebrow)}</div>
  </div>
  <div style="position:absolute;left:84px;top:178px;font-family:Cormorant;font-style:italic;font-weight:500;font-size:44px;color:${t.accentLight}">${esc(p.honorific ?? `${p.firstName} ${p.lastName}`)}</div>
  <div style="position:absolute;left:80px;top:236px;font-family:Brand;font-style:italic;font-size:88px;font-weight:700;letter-spacing:-.015em;line-height:1;white-space:nowrap;background:linear-gradient(180deg,#fff 30%,${t.accentLight} 70%,${t.accent});-webkit-background-clip:text;color:transparent">${logotype}</div>
  <div style="position:absolute;left:88px;top:366px;font-size:24px;font-weight:600;letter-spacing:.62em;color:${t.accent}">${esc(business.logo.wordmark.secondary)}</div>
  <div style="position:absolute;left:86px;top:418px;width:150px;height:1px;background:linear-gradient(90deg,${t.accent},transparent)"></div>
  <div style="position:absolute;left:86px;top:446px;width:520px;font-size:25px;line-height:1.4;color:rgba(255,255,255,.75)">${esc(business.company.slogan)}</div>
  <div style="position:absolute;left:86px;bottom:66px;font-size:21px;letter-spacing:.04em;color:${t.accentLight}">${esc(business.contact.phoneDisplay)}${business.contact.landline ? ` · ${esc(business.contact.landline.display)}` : ''}</div>
</div></body></html>`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(brand, 'og-image.jpg'), type: 'jpeg', quality: 86 })
console.log('  ✓ og-image.jpg')

// 3. Apple touch icon (square, iOS applies its own rounding).
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<html><body style="margin:0">${mark.replace('<svg ', '<svg width="180" height="180" ').replace(/rx="\d+"/, 'rx="0"')}</body></html>`)
await page.screenshot({ path: path.join(brand, 'apple-touch-icon.png') })
console.log('  ✓ apple-touch-icon.png')

await browser.close()
