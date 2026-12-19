import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Hand } from 'lucide-react'
import business from '../config/business'
import { whatsappLink } from '../lib/links'
import { useInView } from '../hooks/useInView'
import Reveal from './ui/Reveal'
import { WhatsAppIcon } from './ui/icons'

/** Acuity printed next to each line, largest line first. */
const ACUITY = ['1/10', '2/10', '3/10', '4/10', '5/10', '7/10', '10/10']

function Chart({ lines }: { lines: string[] }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[3.2%] px-[8%] py-[8%]">
      {lines.map((line, i) => {
        // Sizes shrink line after line, like a real acuity chart.
        const size = 15.5 * 0.72 ** i
        return (
          <div key={line + i} className="relative flex w-full items-center justify-center">
            <span
              className="font-display leading-none font-bold text-brand-ink"
              style={{ fontSize: `min(${size}vw, ${size * 4.6}px)`, letterSpacing: '0.28em', paddingLeft: '0.28em' }}
            >
              {line}
            </span>
            <span className="absolute right-0 font-display text-[9px] font-semibold text-royal/70 tabular-nums">{ACUITY[i] ?? ''}</span>
          </div>
        )
      })}
    </div>
  )
}

/**
 * "Mise au point": a blurred acuity chart and a lens that brings it into focus.
 * Drag the lens (or tap the chart); it drifts on its own until touched.
 * Pure CSS masking — the sharp chart is only revealed inside the lens.
 */
export default function FocusSection() {
  const focus = business.focus
  const stage = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const inView = useInView(stage)
  const touched = useRef(false)
  const dragging = useRef(false)

  const place = (x: number, y: number) => {
    const el = stage.current
    if (!el) return
    el.style.setProperty('--fx', `${(Math.min(0.92, Math.max(0.08, x)) * 100).toFixed(2)}%`)
    el.style.setProperty('--fy', `${(Math.min(0.92, Math.max(0.08, y)) * 100).toFixed(2)}%`)
  }

  // Idle drift (Lissajous path) until the first touch.
  useEffect(() => {
    if (reduced || !inView || touched.current) return
    let raf = 0
    const start = performance.now()
    const loop = (now: number) => {
      if (touched.current) return
      const t = (now - start) / 1000
      place(0.5 + Math.sin(t * 0.55) * 0.26, 0.5 + Math.sin(t * 0.9 + 1) * 0.3)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduced, inView])

  if (!focus) return null

  const fromEvent = (e: ReactPointerEvent) => {
    const r = stage.current!.getBoundingClientRect()
    place((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
  }
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    touched.current = true
    stage.current?.classList.add('is-moving')
    fromEvent(e)
    // Drag only from the lens itself, so the page still scrolls on touch screens.
    if ((e.target as HTMLElement).closest('[data-lens]')) {
      dragging.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current || (e.pointerType === 'mouse' && touched.current)) fromEvent(e)
  }
  const onUp = () => {
    dragging.current = false
    stage.current?.classList.remove('is-moving')
  }
  const onEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') touched.current = true
  }

  return (
    <section id="nettete" aria-labelledby="nettete-title" className="bg-pearl pb-20 lg:pb-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow flex items-center gap-3 text-royal">
            <span className="h-px w-8 bg-accent/60" />
            {focus.eyebrow}
          </p>
          <h2 id="nettete-title" className="mt-5 font-logo text-[clamp(2.15rem,8.8vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.005em] text-navy text-balance">
            {focus.title}
          </h2>
          <p className="mt-5 max-w-md text-[16px] leading-relaxed text-muted text-pretty">{focus.text}</p>
          <a
            href={whatsappLink(business.contact.whatsapp, business.quote.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable mt-8 hidden h-14 w-fit items-center gap-3 rounded-2xl bg-navy px-6 font-display text-[15px] font-semibold text-white shadow-[0_18px_40px_-18px_rgba(12,14,18,0.7)] ring-1 ring-accent/30 hover:ring-accent/60 lg:flex"
          >
            <WhatsAppIcon size={19} className="text-ice" />
            Réserver un examen de vue
          </a>
        </Reveal>

        <Reveal delay={0.08}>
          <div
            ref={stage}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerEnter={onEnter}
            className="focus-stage relative mx-auto aspect-[4/5] w-full max-w-[440px] cursor-crosshair touch-pan-y overflow-hidden rounded-[30px] bg-white shadow-[0_40px_80px_-40px_rgba(12,14,18,0.45)] ring-1 ring-navy/[0.07] select-none [--fx:50%] [--fy:42%] [--r:64px] sm:[--r:84px]"
            role="img"
            aria-label="Tableau d’acuité visuelle flou, rendu net à travers un verre que l’on peut déplacer."
          >
            {/* Blurred chart: the world without correction */}
            <div aria-hidden className="absolute inset-0 [filter:blur(3.4px)] opacity-80">
              <Chart lines={focus.lines} />
            </div>
            {/* Sharp, slightly magnified chart, revealed through the lens */}
            <div
              aria-hidden
              className="absolute inset-0 scale-[1.07] bg-white [mask-image:radial-gradient(circle_var(--r)_at_var(--fx)_var(--fy),#000_96%,transparent_100%)] [transform-origin:var(--fx)_var(--fy)]"
            >
              <Chart lines={focus.lines} />
            </div>
            {/* The lens: tortoiseshell rim, glass highlight */}
            <div
              data-lens
              aria-hidden
              className="focus-lens absolute size-[calc(var(--r)*2)] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full [left:var(--fx)] [top:var(--fy)] active:cursor-grabbing"
            >
              <div className="absolute -inset-[7px] rounded-full bg-[conic-gradient(from_200deg,#3a1708,#a8521a,#f0a948,#7a3410,#2a1206,#d9852f,#4a1d08,#3a1708)] shadow-[0_14px_30px_-10px_rgba(12,14,18,0.6)] [mask:radial-gradient(closest-side,transparent_calc(100%-7px),#000_calc(100%-6.5px))]" />
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(70%_55%_at_30%_22%,rgba(255,255,255,0.55),transparent_60%),radial-gradient(closest-side,transparent_82%,rgba(240,122,46,0.18))] ring-1 ring-white/60" />
              <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-full bg-navy px-2.5 py-1 font-display text-[10px] font-semibold tracking-[0.14em] whitespace-nowrap text-ice shadow-lg">
                NET · 10/10
              </span>
            </div>
            <span className="pointer-events-none absolute top-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-pearl/90 px-3 py-1.5 text-[11px] font-medium whitespace-nowrap text-muted ring-1 ring-line backdrop-blur">
              <Hand size={13} strokeWidth={1.8} className="text-royal" />
              Glissez le verre
            </span>
          </div>
          <p className="mx-auto mt-4 max-w-[440px] text-center text-[12px] leading-relaxed text-muted">{focus.disclaimer}</p>
        </Reveal>
      </div>
    </section>
  )
}
