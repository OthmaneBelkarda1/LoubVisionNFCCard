import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import business from '../config/business'
import { hasWebGL } from '../lib/webgl'
import { isLite } from '../lib/device'
import { useInView } from '../hooks/useInView'
import type { PointerState } from './three/GlassesScene'

/** Deterministic particle positions: [left %, top %, animation delay s]. */
const PARTICLES: [number, number, number][] = [
  [14, 22, 0], [84, 18, 1.2], [9, 58, 2.1], [90, 52, 0.6], [24, 8, 3], [76, 72, 1.8], [18, 80, 2.6], [66, 6, 0.9],
]

// three.js, R3F and drei live in this lazy chunk — never in the initial bundle.
const GlassesScene = lazy(() => import('./three/GlassesScene'))

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * TABO axis dial — the 0–180° scale printed on every eyeglass prescription —
 * drawn as a fine engraved half-ring behind the glasses.
 */
function AxisDial() {
  const ticks = Array.from({ length: 37 }, (_, i) => i * 5)
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-[4%] h-[92%] w-[92%]" fill="none">
      <circle cx="200" cy="200" r="186" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <circle cx="200" cy="200" r="150" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
      {ticks.map((deg) => {
        const a = (deg * Math.PI) / 180
        const long = deg % 30 === 0
        const r1 = 186
        const r2 = long ? 172 : 179
        return (
          <line
            key={deg}
            x1={200 + Math.cos(a) * r1}
            y1={200 - Math.sin(a) * r1}
            x2={200 + Math.cos(a) * r2}
            y2={200 - Math.sin(a) * r2}
            stroke="currentColor"
            strokeOpacity={long ? 0.5 : 0.25}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        )
      })}
      {[0, 30, 60, 90, 120, 150, 180].map((deg) => {
        const a = (deg * Math.PI) / 180
        return (
          <text
            key={deg}
            x={200 + Math.cos(a) * 160}
            y={200 - Math.sin(a) * 160 + 3.5}
            textAnchor="middle"
            fontSize="10"
            fontFamily="Manrope Variable, Manrope, sans-serif"
            fontWeight="600"
            fill="currentColor"
            fillOpacity="0.45"
          >
            {deg}°
          </text>
        )
      })}
    </svg>
  )
}

/**
 * Hero centrepiece. The poster (a real render of the 3D glasses) is painted
 * immediately; the WebGL scene is loaded when the browser is idle and
 * cross-fades in over it. If WebGL is missing or fails, the poster stays.
 */
export default function HeroVisual() {
  const stage = useRef<HTMLDivElement>(null)
  const pointer = useRef<PointerState>({ x: 0, y: 0, spin: 0, taps: 0 })
  const reducedMotion = !!useReducedMotion()
  const visible = useInView(stage, '80px')
  const [mount, setMount] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  const enabled = business.hero.asset !== 'none'

  // The poster is identical to the first 3D frame, so WebGL (≈250 kB of three.js,
  // shader compilation, environment baking) waits for the first interaction —
  // touch, scroll, mouse move — or a few idle seconds. Contact actions are never
  // competing with the 3D scene for the main thread during page load.
  // Lite (Android): compiling the shaders freezes the phone for seconds, so the
  // scene loads only when the glasses themselves are tapped (see spin below).
  useEffect(() => {
    if (!enabled || isLite || !hasWebGL()) return
    const events = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'] as const
    let idleId: number | undefined
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, start))
      window.clearTimeout(timer)
    }
    function start() {
      cleanup()
      idleId = idle(() => setMount(true), { timeout: 800 })
    }
    events.forEach((e) => window.addEventListener(e, start, { passive: true }))
    const timer = window.setTimeout(start, 5000)
    return () => {
      cleanup()
      if (idleId !== undefined) cancelIdle(idleId)
    }
  }, [enabled])

  // Pointer tracking on the whole hero section for a gentle parallax response.
  useEffect(() => {
    const hero = stage.current?.closest('header')
    if (!hero) return
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect()
      pointer.current.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
      pointer.current.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    }
    const leave = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', leave)
    hero.addEventListener('pointercancel', leave)
    return () => {
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      hero.removeEventListener('pointercancel', leave)
    }
  }, [])

  const onReady = useCallback(() => setReady(true), [])
  // Tap: the glasses fold their temples and spin, then open again.
  const spin = () => {
    // The tap is recorded below and replayed by the scene once it has loaded.
    if (isLite && enabled && hasWebGL()) setMount(true)
    if (reducedMotion) return
    pointer.current.spin += 2.6
    pointer.current.taps += 1
  }

  const showScene = mount && !failed
  const sceneVisible = showScene && ready

  return (
    <div ref={stage} className="relative mx-auto aspect-square w-[min(100%,460px,42svh)] lg:w-full lg:max-w-[560px]" onPointerDown={spin}>
      {/* Futuristic stage: halo, light beam, holographic pedestal, particles, HUD */}
      <div aria-hidden className="pointer-events-none absolute inset-0 [perspective:900px]">
        <div className={`absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_45%,color-mix(in_srgb,var(--color-accent)_42%,transparent),color-mix(in_srgb,var(--color-royal)_18%,transparent)_45%,transparent_66%)] ${isLite ? '' : 'blur-2xl'}`} />
        <div className="absolute top-[10%] left-1/2 h-[72%] w-[62%] -translate-x-1/2 bg-[linear-gradient(0deg,color-mix(in_srgb,var(--color-ice)_22%,transparent),transparent_80%)] opacity-70 [clip-path:polygon(24%_100%,76%_100%,100%_0,0_0)]" />
        {/* Pedestal: square rings tilted into ellipses */}
        <div className="absolute top-[77%] left-1/2 aspect-square w-[84%] [transform:translate(-50%,-50%)_rotateX(76deg)]">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent)_55%,transparent),color-mix(in_srgb,var(--color-royal)_25%,transparent)_55%,transparent)]" />
          <div className="holo-ring absolute inset-0 motion-safe:animate-[spin-slow_16s_linear_infinite]" />
          <div className="absolute inset-[13%] rounded-full border border-ice/25" />
          <div className="holo-ring absolute inset-[26%] motion-safe:animate-[spin-slow_10s_linear_infinite_reverse]" />
          <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.55),transparent)]" />
        </div>
        {PARTICLES.map(([x, y, d], i) => (
          <span
            key={i}
            className="absolute size-[3px] rounded-full bg-ice shadow-[0_0_8px_var(--color-ice)] motion-safe:animate-[twinkle_4s_ease-in-out_infinite]"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s`, opacity: 0.4 }}
          />
        ))}
        <div className="absolute inset-0 text-ice motion-safe:animate-[spin-slow_120s_linear_infinite]">
          <AxisDial />
        </div>
        <div className="hud-corners absolute inset-x-[3%] top-[3%] bottom-[11%]" />
        <span className="absolute top-[3.5%] left-[7%] font-display text-[9px] font-semibold tracking-[0.28em] text-ice/55">OPTIQUE · 3D</span>
        <span className="absolute right-[7%] bottom-[11.5%] font-display text-[9px] font-semibold tracking-[0.28em] text-ice/55">NETTETÉ · 10/10</span>
      </div>

      {/* Poster — instant paint, LCP-friendly, and the no-WebGL fallback */}
      <img
        src={business.hero.poster}
        srcSet={business.hero.posterSrcSet}
        sizes="(min-width: 1024px) 560px, min(100vw, 42svh)"
        alt=""
        width={920}
        height={920}
        fetchPriority="high"
        decoding="async"
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ease-out ${
          sceneVisible ? 'opacity-0' : 'opacity-100'
        } ${!showScene && !reducedMotion ? 'motion-safe:animate-[float_7s_ease-in-out_infinite]' : ''}`}
      />

      {showScene && (
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${sceneVisible ? 'opacity-100' : 'opacity-0'}`}
        >
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <GlassesScene
                pointer={pointer}
                active={visible}
                reducedMotion={reducedMotion}
                lite={isLite}
                onReady={onReady}
                colors={{
                  material: business.hero.materialColor,
                  accent: business.theme.accent,
                  accentLight: business.theme.accentLight,
                }}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      {/* Scan line passing over the model */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-[14%] top-[6%] bottom-[16%] overflow-hidden ${isLite ? '' : 'mix-blend-screen'}`}>
        <div className="h-[9%] w-full bg-[linear-gradient(180deg,transparent_0%,color-mix(in_srgb,var(--color-ice)_7%,transparent)_80%,color-mix(in_srgb,var(--color-ice)_55%,transparent)_97%,transparent_100%)] opacity-0 [mask-image:linear-gradient(90deg,transparent,black_20%,black_80%,transparent)] motion-safe:animate-[scan_7s_ease-in-out_2s_infinite]" />
      </div>
    </div>
  )
}
