import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'

export interface PointerState {
  /** Normalised pointer position over the hero, -1..1. */
  x: number
  y: number
  /** Angular velocity impulse added on tap (decays). */
  spin: number
  /** Incremented on every tap: the temples fold, then open again. */
  taps: number
}

export interface GlassesSceneProps {
  pointer: MutableRefObject<PointerState>
  /** Render loop runs only while the hero is visible. */
  active: boolean
  reducedMotion: boolean
  colors: { material: string; accent: string; accentLight: string }
  /** Called after the first frame with the model is rendered. */
  onReady?: () => void
  /** Deterministic still frame (used to render the poster image). */
  still?: boolean
  /** Lighter shaders and resolution for Android GPUs (see lib/device.ts). */
  lite?: boolean
}

const isSmallScreen = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches

// ── Procedural eyeglasses ───────────────────────────────────────────────────
// Tortoiseshell acetate front, rose-copper metal temples, coated lenses.
// Every part is extruded, lathed or swept in code: no model file to download.

/** Lens half-size and centre offset (x). */
const LENS = { a: 0.6, b: 0.46, cx: 0.8 }
/** Rim width around the lens. */
const RIM = 0.088
/** Acetate thickness (front ↔ back). */
const DEPTH = 0.07
const TEMPLE_LENGTH = 2.05
const HINGE_X = LENS.cx + LENS.a + RIM - 0.03
const HINGE_Y = 0.17

/**
 * Lens contour: a superellipse, flatter on top and slightly tapered towards the
 * nose and the bottom — a soft "panto" shape that suits most faces.
 */
function contour(t: number, grow = 0) {
  const c = Math.cos(t)
  const s = Math.sin(t)
  const n = s > 0 ? 3.8 : 2.8
  let x = Math.sign(c) * Math.abs(c) ** (2 / n) * (LENS.a + grow)
  const y = Math.sign(s) * Math.abs(s) ** (2 / n) * (LENS.b + grow)
  // Taper the lower half (narrower at the bottom) and the nasal side.
  const low = Math.max(0, -y / LENS.b)
  x *= 1 - 0.09 * low ** 1.4
  if (x < 0) x *= 1 - 0.06 * low
  return new THREE.Vector2(x, y)
}

const contourPoints = (grow: number, count = 96, mirror = false) =>
  Array.from({ length: count }, (_, i) => {
    const p = contour((i / count) * Math.PI * 2, grow)
    if (mirror) p.x = -p.x
    return p
  })

/** Rim for one eye: outer contour with the lens hole, extruded with a soft bevel. */
function rimGeometry(side: 1 | -1) {
  // side = 1 → right of the picture (nasal side towards -x).
  const mirror = side === -1
  const outer = new THREE.Shape(contourPoints(RIM, 96, mirror))
  outer.holes.push(new THREE.Path(contourPoints(0, 96, mirror)))
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 4,
    curveSegments: 1,
  })
  geo.translate(side * LENS.cx, 0, -DEPTH / 2)
  geo.computeVertexNormals()
  return geo
}

/** Domed lens built on a polar grid, so the reflections slide across a real curve. */
function lensGeometry(side: 1 | -1) {
  const rings = 14
  const seg = 72
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  pos.push(0, 0, 0.03)
  uv.push(0.5, 0.5)
  const edge = contourPoints(0.018, seg, side === -1)
  for (let r = 1; r <= rings; r++) {
    const k = r / rings
    for (let i = 0; i < seg; i++) {
      const p = edge[i]
      pos.push(p.x * k, p.y * k, 0.03 * (1 - k * k))
      uv.push(0.5 + (p.x * k) / 2, 0.5 + (p.y * k) / 2)
    }
  }
  for (let i = 0; i < seg; i++) idx.push(0, 1 + i, 1 + ((i + 1) % seg))
  for (let r = 1; r < rings; r++) {
    const a0 = 1 + (r - 1) * seg
    const b0 = 1 + r * seg
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg
      idx.push(a0 + i, b0 + i, b0 + j, a0 + i, b0 + j, a0 + j)
    }
  }
  // The mirrored contour runs the other way round: flip the winding so both lenses face forward.
  if (side === -1)
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  geo.translate(side * LENS.cx, 0, 0)
  return geo
}

/** Temple arm, from the hinge (origin) towards the back, bending down behind the ear. */
function templeCurve(side: 1 | -1) {
  const sx = side * 0.06
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(sx * 0.3, 0, -0.25),
    new THREE.Vector3(sx * 0.8, -0.01, -1.1),
    new THREE.Vector3(sx, -0.04, -1.62),
    new THREE.Vector3(sx, -0.2, -1.92),
    new THREE.Vector3(sx * 0.9, -0.42, -TEMPLE_LENGTH),
  ])
}

function useGlassesGeometry() {
  return useMemo(() => {
    const rims = ([-1, 1] as const).map(rimGeometry)
    const lenses = ([-1, 1] as const).map(lensGeometry)

    // Keyhole bridge: an acetate arch joining the two rims.
    const bridge = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.17, 0.19, 0),
        new THREE.Vector3(-0.09, 0.27, 0.01),
        new THREE.Vector3(0, 0.295, 0.015),
        new THREE.Vector3(0.09, 0.27, 0.01),
        new THREE.Vector3(0.17, 0.19, 0),
      ]),
      48,
      0.055,
      14,
      false,
    )
    bridge.scale(1, 1, 0.9)

    // End pieces: acetate blocks behind the outer corners, carrying the hinges.
    const endPieces = ([-1, 1] as const).map((s) => {
      const g = new THREE.BoxGeometry(0.16, 0.17, 0.18, 2, 2, 2)
      g.translate(s * (HINGE_X + 0.005), HINGE_Y, -0.09)
      return g
    })

    // Metal: hinge barrels, decorative rivets on the front, nose-pad arms.
    const hinges = ([-1, 1] as const).map((s) =>
      new THREE.CylinderGeometry(0.03, 0.03, 0.16, 16).translate(s * (HINGE_X + 0.05), HINGE_Y, -0.17),
    )
    const rivets = ([-1, 1] as const).flatMap((s) =>
      [0.05, -0.03].map((dy) =>
        new THREE.CylinderGeometry(0.021, 0.021, 0.02, 20)
          .rotateX(Math.PI / 2)
          .translate(s * (LENS.cx + LENS.a + 0.037), HINGE_Y + dy, DEPTH / 2 + 0.024),
      ),
    )
    const pads = ([-1, 1] as const).map((s) =>
      new THREE.SphereGeometry(0.07, 20, 12).scale(0.55, 1, 0.3).translate(s * 0.2, -0.1, -0.1),
    )

    const temples = ([-1, 1] as const).map((s) => new THREE.TubeGeometry(templeCurve(s), 90, 0.03, 10, false))
    // Acetate ear tips over the last part of the temples.
    const tips = ([-1, 1] as const).map((s) => {
      const c = templeCurve(s)
      const pts = Array.from({ length: 16 }, (_, i) => c.getPoint(0.72 + (i / 15) * 0.28))
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.048, 12, false)
    })
    const tipCaps = ([-1, 1] as const).map((s) => {
      const end = templeCurve(s).getPoint(1)
      return new THREE.SphereGeometry(0.048, 16, 10).translate(end.x, end.y, end.z)
    })

    return { rims, lenses, bridge, endPieces, hinges, rivets, pads, temples, tips, tipCaps }
  }, [])
}

/** Deterministic PRNG (mulberry32): the tortoiseshell pattern is identical on every load. */
function prng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Tortoiseshell acetate, painted once on a canvas: amber flecks in a dark umber base. */
function useTortoiseTexture() {
  return useMemo(() => {
    const size = 512
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    const rand = prng(1979)
    ctx.fillStyle = '#1a0904'
    ctx.fillRect(0, 0, size, size)
    // Mostly deep umber, with fewer amber and honey flecks on top.
    const palette = ['#3a1607', '#120502', '#5e240b', '#8a3a12', '#120502', '#b85f22', '#e39a4a']
    ctx.filter = 'blur(6px)'
    for (let i = 0; i < 260; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 6 + rand() ** 2.4 * 42
      const color = palette[Math.floor(rand() * palette.length)]
      // Draw wrapped copies so the texture tiles seamlessly.
      for (const dx of [-size, 0, size])
        for (const dy of [-size, 0, size]) {
          ctx.globalAlpha = 0.3 + rand() * 0.55
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.ellipse(x + dx, y + dy, r * (0.6 + rand() * 0.8), r * (0.5 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2)
          ctx.fill()
        }
    }
    ctx.filter = 'none'
    ctx.globalAlpha = 1
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(1.5, 1.5)
    tex.anisotropy = 4
    return tex
  }, [])
}

/** Soft diagonal light streaks, laid over the lenses so they read as clear glass. */
function useGlintTexture() {
  return useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    const band = (from: number, width: number, alpha: number) => {
      const g = ctx.createLinearGradient(0, 0, size, size)
      g.addColorStop(Math.max(0, from - width), 'rgba(255,255,255,0)')
      g.addColorStop(from, `rgba(255,255,255,${alpha})`)
      g.addColorStop(Math.min(1, from + width), 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, size, size)
    }
    band(0.3, 0.09, 0.34)
    band(0.43, 0.025, 0.3)
    band(0.72, 0.05, 0.12)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
}

function useShadowTexture() {
  return useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(0,0,0,0.85)')
    g.addColorStop(0.4, 'rgba(0,0,0,0.4)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
}

/** Fold angle of a temple: 0 open, 1 folded behind the lenses. */
const FOLD_MAX = Math.PI / 2 - 0.06

function Glasses({ pointer, reducedMotion, colors, onReady, still, lite }: Omit<GlassesSceneProps, 'active'>) {
  const group = useRef<THREE.Group>(null)
  const temples = useRef<(THREE.Group | null)[]>([])
  const shadow = useRef<THREE.Mesh>(null)
  const angle = useRef(-0.62) // same angle as the poster → seamless cross-fade
  const smooth = useRef({ x: 0, y: 0, fold: 0 })
  const fold = useRef({ taps: 0, until: 0 })
  const readyFired = useRef(false)
  const shadowTex = useShadowTexture()
  const tortoise = useTortoiseTexture()
  const glintTex = useGlintTexture()
  const g = useGlassesGeometry()

  useEffect(
    () => () => {
      Object.values(g)
        .flat()
        .forEach((geo) => geo.dispose())
      tortoise.dispose()
      glintTex.dispose()
      shadowTex.dispose()
    },
    [g, tortoise, glintTex, shadowTex],
  )

  const acetate = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: tortoise,
        roughness: 0.3,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.1,
      }),
    [tortoise],
  )
  const metal = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: colors.material,
        metalness: 1,
        roughness: 0.18,
        clearcoat: 0.5,
        clearcoatRoughness: 0.1,
        envMapIntensity: 1.5,
      }),
    [colors.material],
  )
  // Coated lens: mostly clear, with the violet-green sheen of an anti-reflective treatment.
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        metalness: 0,
        roughness: 0.02,
        transparent: true,
        opacity: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0,
        // Iridescence is the heaviest shader chunk: skipped on lite devices.
        iridescence: lite ? 0 : 1,
        iridescenceIOR: 1.6,
        iridescenceThicknessRange: [180, 520],
        envMapIntensity: 3.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [lite],
  )
  const glint = useMemo(
    () => new THREE.MeshBasicMaterial({ map: glintTex, transparent: true, depthWrite: false, toneMapped: false }),
    [glintTex],
  )
  useEffect(() => () => glint.dispose(), [glint])
  useEffect(() => () => acetate.dispose(), [acetate])
  useEffect(() => () => metal.dispose(), [metal])
  useEffect(() => () => glass.dispose(), [glass])

  useFrame((state, delta) => {
    const grp = group.current
    if (!grp) return
    const dt = Math.min(delta, 1 / 20)
    const t = state.clock.elapsedTime
    const p = pointer.current
    const calm = reducedMotion || still

    const follow = 1 - Math.exp(-dt * 3.2)
    smooth.current.x += (p.x - smooth.current.x) * follow
    smooth.current.y += (p.y - smooth.current.y) * follow

    p.spin *= Math.exp(-dt * 2.2)
    if (!calm) angle.current += dt * 0.32 + p.spin * dt

    const float = calm ? 0 : Math.sin(t * 0.9) * 0.07
    grp.position.y = 0.12 + float
    grp.rotation.y = angle.current + smooth.current.x * 0.45
    grp.rotation.x = 0.16 - smooth.current.y * 0.18
    grp.rotation.z = calm ? 0 : Math.sin(t * 0.6) * 0.035

    // A tap folds the temples, which open again a moment later (like trying a pair on).
    if (p.taps !== fold.current.taps) {
      fold.current.taps = p.taps
      fold.current.until = t + 1.1
    }
    const targetFold = !reducedMotion && t < fold.current.until ? 1 : 0
    smooth.current.fold += (targetFold - smooth.current.fold) * (1 - Math.exp(-dt * 5))
    const f = smooth.current.fold * FOLD_MAX
    temples.current.forEach((tg, i) => {
      if (!tg) return
      tg.rotation.y = i === 0 ? -f : f
      // The right temple slides back on its hinge so the folded arms stack instead of crossing.
      if (i === 1) tg.position.z = -0.17 - smooth.current.fold * 0.08
    })

    if (shadow.current) {
      const s = 1 - float * 1.4
      shadow.current.scale.set(3.3 * s, 1.5 * s, 1)
      ;(shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.55 - float * 1.4
    }

    if (!readyFired.current) {
      readyFired.current = true
      requestAnimationFrame(() => onReady?.())
    }
  })

  return (
    <>
      <group ref={group} scale={0.9}>
        {g.rims.map((geo, i) => (
          <mesh key={i} geometry={geo} material={acetate} />
        ))}
        <mesh geometry={g.bridge} material={acetate} />
        {g.endPieces.map((geo, i) => (
          <mesh key={i} geometry={geo} material={acetate} />
        ))}
        {g.hinges.map((geo, i) => (
          <mesh key={i} geometry={geo} material={metal} />
        ))}
        {g.rivets.map((geo, i) => (
          <mesh key={i} geometry={geo} material={metal} />
        ))}
        {/* Temples pivot on their hinge: left (-x) folds towards +x, right towards -x, one above the other. */}
        {([-1, 1] as const).map((s, i) => (
          <group
            key={s}
            position={[s * (HINGE_X + 0.05), HINGE_Y, -0.17]}
            ref={(el) => void (temples.current[i] = el)}
          >
            <mesh geometry={g.temples[i]} material={metal} />
            <mesh geometry={g.tips[i]} material={acetate} />
            <mesh geometry={g.tipCaps[i]} material={acetate} />
          </group>
        ))}
        {g.pads.map((geo, i) => (
          <mesh key={i} geometry={geo} material={glass} renderOrder={1} />
        ))}
        {g.lenses.map((geo, i) => (
          <mesh key={i} geometry={geo} material={glass} renderOrder={2} />
        ))}
        {g.lenses.map((geo, i) => (
          <mesh key={`glint${i}`} geometry={geo} material={glint} position-z={0.004} renderOrder={3} />
        ))}
      </group>
      <mesh ref={shadow} position={[0, -1.05, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.55} toneMapped={false} />
      </mesh>
    </>
  )
}

/**
 * Photo-studio environment map, baked once with PMREM from a handful of
 * emissive "softboxes" (the Lightformer technique) — no HDR file to download.
 * The long strip lights draw the clean highlights across the lenses.
 */
function StudioEnvironment({ accent, accentLight }: { accent: string; accentLight: string }) {
  const { gl, scene } = useThree()
  useEffect(() => {
    const studio = new THREE.Scene()
    studio.background = new THREE.Color('#060708')
    const panels: { color: string; intensity: number; pos: [number, number, number]; scale: [number, number]; ring?: boolean }[] = [
      { color: '#ffffff', intensity: 2.6, pos: [0, 5, 1], scale: [8, 3] },
      { color: '#fff4ea', intensity: 2.4, pos: [-4.5, 1, 2], scale: [1.2, 7] },
      { color: '#ffffff', intensity: 1.3, pos: [4.5, 0.5, 2.5], scale: [0.7, 6] },
      { color: accent, intensity: 1.9, pos: [5, -1, -2], scale: [6, 4] },
      { color: accentLight, intensity: 1.3, pos: [-2, 2, -6], scale: [4, 4], ring: true },
      { color: '#22262c', intensity: 1, pos: [0, -4, 2], scale: [8, 4] },
      { color: '#ffffff', intensity: 1.8, pos: [0, 1.4, 6], scale: [6, 0.5] },
      { color: '#cfe6ff', intensity: 1.2, pos: [-3, -1, 5], scale: [0.4, 4] },
    ]
    const disposables: { dispose: () => void }[] = []
    for (const p of panels) {
      const geo = p.ring ? new THREE.RingGeometry(0.5, 1, 64) : new THREE.PlaneGeometry(1, 1)
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.color).multiplyScalar(p.intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(...p.pos)
      mesh.scale.set(p.scale[0], p.scale[1], 1)
      mesh.lookAt(0, 0, 0)
      studio.add(mesh)
      disposables.push(geo, mat)
    }
    const pmrem = new THREE.PMREMGenerator(gl)
    const target = pmrem.fromScene(studio, 0.02)
    scene.environment = target.texture
    pmrem.dispose()
    disposables.forEach((d) => d.dispose())
    return () => {
      scene.environment = null
      target.dispose()
    }
  }, [gl, scene, accent, accentLight])
  return null
}

function Studio({ accent, accentLight }: { accent: string; accentLight: string }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[2.5, 5, 4]} intensity={2.4} color="#fff6ee" />
      <directionalLight position={[-1, 0.5, 6]} intensity={0.9} color="#ffffff" />
      <directionalLight position={[-4, 1.5, -3]} intensity={2} color={accentLight} />
      <directionalLight position={[4, -1, -2]} intensity={1.3} color={accent} />
      <StudioEnvironment accent={accent} accentLight={accentLight} />
    </>
  )
}

function FrameLoopController({ active }: { active: boolean }) {
  const { invalidate } = useThree()
  useEffect(() => {
    if (active) invalidate()
  }, [active, invalidate])
  return null
}

export default function GlassesScene(props: GlassesSceneProps) {
  const { active, colors, still, lite } = props
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, lite ? 1.5 : isSmallScreen() ? 1.75 : 2))

  return (
    <Canvas
      dpr={dpr}
      frameloop={active || still ? 'always' : 'never'}
      camera={{ position: [0, 0.6, 7.3], fov: 30, near: 0.1, far: 50 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: !!still,
        toneMapping: THREE.NeutralToneMapping,
      }}
      onCreated={({ camera }) => camera.lookAt(0, 0.05, 0)}
      style={{ touchAction: 'pan-y' }}
      aria-hidden
    >
      <FrameLoopController active={active} />
      <PerformanceMonitor onDecline={() => setDpr(1)} flipflops={2} />
      <Studio accent={colors.accent} accentLight={colors.accentLight} />
      <Glasses {...props} />
    </Canvas>
  )
}
