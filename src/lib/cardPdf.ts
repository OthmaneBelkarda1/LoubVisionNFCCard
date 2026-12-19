import business from '../config/business'
import { EYE, MARK_COLORS } from '../components/ui/BrandMark'
import { splitWordmark } from '../components/ui/Wordmark'
import { VU, VU_FONTS } from '../components/ui/VisionUnikLogo'

/**
 * Printable PDF of the business card front (graphite card, orange band, copper foil).
 *
 * The card is drawn with Canvas 2D in a 400×252 design space (same geometry as
 * the on-screen card), rendered at ~650 dpi, and wrapped in a minimal,
 * dependency-free PDF at the exact card size (85.6 × 54 mm) with clickable
 * phone / e-mail / website links.
 */

const W = 400
const H = 252
const CARD_MM = { w: 85.6, h: 54 }
const SCALE = 5.5 // 2200 × 1386 px ≈ 650 dpi at 85.6 mm

const ICONS = {
  mobile:
    'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M12 18h.01',
  phone:
    'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384',
  mail: 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7 M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  globe: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20 M2 12h20',
}

const FONT_LOGO = '"Cormorant Garamond"'
const FONT_TEXT = '"Inter Variable", Inter'
const FONT_UI = '"Manrope Variable", Manrope'
const FONT_BRAND = '"Open Sans"'

type Ctx = CanvasRenderingContext2D

/** Draws text with manual letter-spacing (canvas letterSpacing is not universal). */
function spacedText(ctx: Ctx, text: string, x: number, y: number, spacing: number, align: 'center' | 'left' = 'center') {
  const chars = [...text]
  const widths = chars.map((c) => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let cx = align === 'center' ? x - total / 2 : x
  ctx.textAlign = 'left'
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y)
    cx += widths[i] + spacing
  })
}

/** Shrinks the font until `text` fits `maxWidth`, then draws it. */
function fitText(ctx: Ctx, text: string, x: number, y: number, maxWidth: number, weight: number, size: number, family: string) {
  let s = size
  ctx.font = `${weight} ${s}px ${family}`
  while (ctx.measureText(text).width > maxWidth && s > 6) {
    s -= 0.25
    ctx.font = `${weight} ${s}px ${family}`
  }
  ctx.fillText(text, x, y)
}

/** Gold gradient in the card's coordinate space. */
function gold(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, tone: 'light' | 'color' = 'light') {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  g.addColorStop(0, MARK_COLORS[tone].from)
  g.addColorStop(1, MARK_COLORS[tone].to)
  return g
}

/** The eye emblem (the "o" of the logo), `size` wide, top-left at (x, y). */
function drawMark(ctx: Ctx, x: number, y: number, size: number, alpha = 1) {
  const k = size / 64
  const c = MARK_COLORS.light
  const { ring, inner, pupil } = EYE
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.scale(k, k)
  ctx.strokeStyle = gold(ctx, 10, 6, 54, 58)
  ctx.lineWidth = ring.width
  ctx.beginPath()
  ctx.arc(ring.cx, ring.cy, ring.r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = alpha * inner.opacity
  ctx.strokeStyle = c.inner
  ctx.lineWidth = inner.width
  ctx.beginPath()
  ctx.arc(ring.cx, ring.cy, inner.r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = alpha
  ctx.fillStyle = c.pupil
  ctx.beginPath()
  ctx.arc(pupil.cx, pupil.cy, pupil.r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** The logotype (bold italic, eye in place of the "o"), centred on cx, baseline y. */
function drawWordmark(ctx: Ctx, text: string, cx: number, y: number, size: number, maxWidth: number) {
  const parts = splitWordmark(text)
  let s = size
  const measure = () => {
    ctx.font = `italic 700 ${s}px ${FONT_BRAND}`
    if (!parts) return ctx.measureText(text).width
    return ctx.measureText(parts[0]).width + s * 0.694 + ctx.measureText(parts[1]).width
  }
  while (measure() > maxWidth && s > 8) s -= 0.25
  const total = measure()
  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  if (!parts) {
    ctx.fillText(text, cx - total / 2, y)
    return
  }
  let x = cx - total / 2
  ctx.fillText(parts[0], x, y)
  x += ctx.measureText(parts[0]).width + s * 0.012
  // Same placement as the on-screen Wordmark: 0.67em box, dropped 0.075em.
  drawMark(ctx, x, y - s * 0.67 + s * 0.075, s * 0.67)
  x += s * 0.682
  ctx.fillStyle = '#ffffff'
  ctx.font = `italic 700 ${s}px ${FONT_BRAND}`
  ctx.fillText(parts[1], x, y)
}

/** Franchise logo (light version), `width` wide, top-left at (x, y). Same geometry as VisionUnikLogo. */
function drawVisionUnik(ctx: Ctx, x: number, y: number, width: number) {
  const k = width / VU.w
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(k, k)
  ctx.fillStyle = VU.orange
  ctx.fill(new Path2D(VU.arcTop))
  ctx.fillStyle = VU.arcGrey.light
  ctx.fill(new Path2D(VU.arcBottom))
  const word = (w: typeof VU.vision | typeof VU.unik, color: string) => {
    ctx.save()
    ctx.font = `${w.weight} ${w.size}px ${VU_FONTS.sans}`
    ctx.fillStyle = color
    ctx.textAlign = 'left'
    ctx.translate(w.x, w.y)
    ctx.scale(w.length / ctx.measureText(w.text).width, 1)
    ctx.fillText(w.text, 0, 0)
    ctx.restore()
  }
  word(VU.vision, VU.grey.light)
  word(VU.unik, VU.orange)
  const { eye } = VU
  ctx.strokeStyle = VU.orange
  ctx.lineWidth = eye.ringWidth
  ctx.beginPath()
  ctx.arc(eye.cx, eye.cy, eye.ring, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 2.4
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(VU.almond))
  const iris = ctx.createRadialGradient(eye.cx - 1.5, eye.cy - 1.5, 0, eye.cx, eye.cy, 7.6)
  iris.addColorStop(0, '#B07A4E')
  iris.addColorStop(1, '#5A3420')
  const dot = (cx: number, cy: number, r: number, fill: string | CanvasGradient) => {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  dot(eye.cx, eye.cy, 7.6, iris)
  dot(eye.cx, eye.cy, 3.6, '#24170F')
  dot(eye.cx - 2.6, eye.cy - 2.8, 1.5, 'rgba(255,255,255,0.9)')
  ctx.font = `600 ${VU.line.size}px ${VU_FONTS.serif}`
  ctx.fillStyle = VU.tagline.light
  ctx.fillText(VU.line.text, VU.line.x, VU.line.y)
  ctx.restore()
}

function drawIcon(ctx: Ctx, d: string, cx: number, cy: number, size: number, color: string) {
  const k = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(k, k)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(d))
  ctx.restore()
}

function drawNfc(ctx: Ctx, cx: number, cy: number, size: number) {
  const k = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(k, k)
  ctx.globalAlpha = 0.8
  ctx.strokeStyle = business.theme.accent
  ctx.fillStyle = business.theme.accent
  ctx.lineWidth = 1.7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(4.6, 12, 1.3, 0, Math.PI * 2)
  ctx.fill()
  const a = (52 * Math.PI) / 180
  for (const r of [5.5, 10, 14.5]) {
    ctx.beginPath()
    ctx.arc(4, 12, r, -a, a)
    ctx.stroke()
  }
  ctx.restore()
}

export interface CardLink {
  /** Rectangle in the 400×252 design space: x, y, width, height. */
  rect: [number, number, number, number]
  uri: string
}

/** Contact rows printed on the card (same order as the on-screen card). */
function rows() {
  const { contact } = business
  const out: { icon: string; text: string; uri: string }[] = [
    { icon: ICONS.mobile, text: contact.phoneDisplay, uri: `tel:${contact.phone}` },
  ]
  if (contact.landline) out.push({ icon: ICONS.phone, text: contact.landline.display, uri: `tel:${contact.landline.phone}` })
  if (contact.email) out.push({ icon: ICONS.mail, text: contact.email, uri: `mailto:${contact.email}` })
  if (contact.website)
    out.push({ icon: ICONS.globe, text: contact.websiteDisplay ?? contact.website.replace(/^https?:\/\//, ''), uri: contact.website })
  return out
}

/** Draws the card front into a 400×252 design space; returns link areas. */
export function drawCardFront(ctx: Ctx): CardLink[] {
  const { theme, profile, logo } = business

  // Background — graphite with a warm glow top-left.
  const bg = ctx.createLinearGradient(110, -50, 290, 300)
  bg.addColorStop(0, '#1b1b1f')
  bg.addColorStop(1, '#0a0a0c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 300)
  glow.addColorStop(0, 'rgba(58,32,18,1)')
  glow.addColorStop(0.55, 'rgba(58,32,18,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // Orange band on the left edge, as on the printed card.
  const band = ctx.createLinearGradient(0, 0, 0, H)
  band.addColorStop(0, theme.accentLight)
  band.addColorStop(0.35, theme.accent)
  band.addColorStop(1, theme.royal)
  ctx.fillStyle = band
  ctx.fillRect(0, 0, 12.8, H)

  // Fine copper frame.
  ctx.strokeStyle = 'rgba(240,122,46,0.28)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.roundRect(28, 11.3, W - 46, H - 22.6, 10)
  ctx.stroke()

  // Large faint watermark seal, bottom right.
  drawMark(ctx, W - 205, H - 197, 252, 0.06)

  // Left: the logo as printed (logotype with the eye, tagline).
  const cx = 101
  const f = 22
  const withFranchise = !!business.franchise
  let y = withFranchise ? 112 : 132
  ctx.textBaseline = 'alphabetic'
  drawWordmark(ctx, logo.wordmark.primary, cx, y, 29, 146)
  if (withFranchise) drawVisionUnik(ctx, cx - 54, y + 36, 108)
  y += 21
  ctx.fillStyle = theme.accentLight
  ctx.font = `600 ${0.38 * f}px ${FONT_UI}`
  spacedText(ctx, logo.wordmark.secondary, cx, y, 0.45 * 0.38 * f)

  // Divider.
  const div = ctx.createLinearGradient(0, 53, 0, 199)
  div.addColorStop(0, 'rgba(240,122,46,0)')
  div.addColorStop(0.5, theme.accent)
  div.addColorStop(1, 'rgba(240,122,46,0)')
  ctx.fillStyle = div
  ctx.fillRect(189, 53, 0.8, 146)

  // Right: name, role and contact rows, vertically centred.
  const x0 = 208
  const maxX = 368
  const list = rows()
  const rowH = 22
  const blockH = 17 + 14 + 12 + list.length * rowH - (rowH - 18)
  y = (H - blockH) / 2 + 14
  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  ctx.font = `italic 600 17px ${FONT_LOGO}`
  ctx.fillText(`${profile.firstName} ${profile.lastName}`, x0, y)
  y += 13
  ctx.fillStyle = 'rgba(255,208,174,0.78)'
  ctx.font = `600 6.6px ${FONT_UI}`
  spacedText(ctx, profile.role.toUpperCase(), x0, y, 1.1, 'left')
  y += 12 + 10

  const links: CardLink[] = []
  list.forEach((row, i) => {
    const cy = y + i * rowH
    ctx.fillStyle = gold(ctx, x0, cy - 8, x0 + 16, cy + 8)
    ctx.beginPath()
    ctx.arc(x0 + 8, cy, 8, 0, Math.PI * 2)
    ctx.fill()
    drawIcon(ctx, row.icon, x0 + 8, cy, 9.5, theme.midnight)
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    fitText(ctx, row.text, x0 + 23, cy + 3.7, maxX - x0 - 23, 500, 10.6, FONT_TEXT)
    links.push({ rect: [x0, cy - 10, maxX - x0, 20], uri: row.uri })
  })

  drawNfc(ctx, 363, 32, 18)
  return links
}

// ── Minimal PDF writer (one page, one JPEG, link annotations) ─────────────

const latin1 = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff)
const pdfString = (s: string) => `(${s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')})`
/** UTF-16BE hex string, for non-ASCII metadata. */
const pdfText = (s: string) =>
  '<FEFF' + [...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase() + '>'

export function buildPdf(
  jpeg: Uint8Array,
  px: { w: number; h: number },
  links: CardLink[],
  title: string,
): Uint8Array {
  const mm = 72 / 25.4
  const pw = +(CARD_MM.w * mm).toFixed(2)
  const ph = +(CARD_MM.h * mm).toFixed(2)
  const sx = pw / W
  const sy = ph / H

  const annots = links.map((l) => {
    const [x, y, w, h] = l.rect
    const r = [x * sx, ph - (y + h) * sy, (x + w) * sx, ph - y * sy].map((v) => v.toFixed(2)).join(' ')
    return `<< /Type /Annot /Subtype /Link /Rect [${r}] /Border [0 0 0] /A << /S /URI /URI ${pdfString(l.uri)} >> >>`
  })
  const firstAnnot = 6
  const infoId = firstAnnot + annots.length
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`

  const objects: (string | [string, Uint8Array])[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [${annots
      .map((_, i) => `${firstAnnot + i} 0 R`)
      .join(' ')}] >>`,
    [
      `<< /Type /XObject /Subtype /Image /Width ${px.w} /Height ${px.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
      jpeg,
    ],
    [`<< /Length ${content.length} >>`, latin1(content)],
    ...annots,
    `<< /Title ${pdfText(title)} /Author ${pdfText(business.company.name)} /Producer (Popcard) >>`,
  ]

  const chunks: Uint8Array[] = []
  let size = 0
  const push = (b: Uint8Array) => {
    chunks.push(b)
    size += b.length
  }
  push(latin1('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'))
  const offsets: number[] = []
  objects.forEach((obj, i) => {
    offsets.push(size)
    if (typeof obj === 'string') {
      push(latin1(`${i + 1} 0 obj\n${obj}\nendobj\n`))
    } else {
      push(latin1(`${i + 1} 0 obj\n${obj[0]}\nstream\n`))
      push(obj[1])
      push(latin1('\nendstream\nendobj\n'))
    }
  })
  const xref = size
  push(
    latin1(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
        offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('') +
        `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
    ),
  )
  const out = new Uint8Array(size)
  let o = 0
  for (const c of chunks) {
    out.set(c, o)
    o += c.length
  }
  return out
}

/** Renders the card and returns the PDF bytes. */
export async function renderCardPdf(): Promise<Uint8Array> {
  await Promise.all([
    document.fonts.load(`600 22px ${FONT_LOGO}`),
    document.fonts.load(`italic 500 14px ${FONT_LOGO}`),
    document.fonts.load(`italic 600 17px ${FONT_LOGO}`),
    document.fonts.load(`italic 700 29px ${FONT_BRAND}`),
    document.fonts.load(`600 70px ${VU_FONTS.sans}`),
    document.fonts.load(`700 70px ${VU_FONTS.sans}`),
    document.fonts.load(`600 12px ${VU_FONTS.serif}`),
    document.fonts.load(`600 9px ${FONT_UI}`),
    document.fonts.load(`500 12px ${FONT_TEXT}`),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(W * SCALE)
  canvas.height = Math.round(H * SCALE)
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / W, canvas.height / H)
  const links = drawCardFront(ctx)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/jpeg', 0.93),
  )
  const jpeg = new Uint8Array(await blob.arrayBuffer())
  return buildPdf(jpeg, { w: canvas.width, h: canvas.height }, links, `Carte de visite — ${business.company.name}`)
}

export const cardPdfFileName = () =>
  `carte-visite-${business.company.name}`
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase() + '.pdf'

/** Generates and downloads the card PDF. */
export async function downloadCardPdf() {
  const bytes = await renderCardPdf()
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = cardPdfFileName()
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
