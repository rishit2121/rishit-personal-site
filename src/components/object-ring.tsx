"use client"

import * as React from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useTheme } from "next-themes"
import * as THREE from "three"

/**
 * A slowly turning ring of dot-drawn objects, each tied to something about
 * Rishit: cricket, the Trident lab, Berkeley, Authority, dogsitting. All
 * geometry is generated here as point clouds (no assets).
 *
 * The object at the front grows and brightens, and its label is reported via
 * onFocus. Cursor left/right steers the spin; dots under the cursor scatter.
 */

// ── point-cloud builders ─────────────────────────────────────────────────────

type Cloud = { pos: number[]; tone: number[] }
type V3 = [number, number, number]

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(2121)
const gauss = () => {
  const u = Math.max(1e-9, rand())
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
}

function add(c: Cloud, x: number, y: number, z: number, t: number) {
  c.pos.push(x, y, z)
  c.tone.push(t)
}

/** Ellipsoid surface. */
function ellipsoid(c: Cloud, [cx, cy, cz]: V3, [rx, ry, rz]: V3, n: number, t: number | ((p: V3) => number)) {
  for (let i = 0; i < n; i++) {
    let x = gauss(), y = gauss(), z = gauss()
    const l = Math.hypot(x, y, z) || 1
    x /= l; y /= l; z /= l
    const p: V3 = [cx + x * rx, cy + y * ry, cz + z * rz]
    add(c, ...p, typeof t === "function" ? t([x, y, z]) : t)
  }
}

/** Cylinder surface along an axis; optional caps. */
function cylinder(c: Cloud, [cx, cy, cz]: V3, r: number, h: number, n: number, t: number, axis: "x" | "y" | "z" = "y", caps = true, r2 = r) {
  const side = 2 * Math.PI * ((r + r2) / 2) * h
  const cap = Math.PI * (r * r + r2 * r2)
  for (let i = 0; i < n; i++) {
    let a: number, b: number, u: number
    if (caps && rand() < cap / (side + cap)) {
      const top = rand() < 0.5
      const rr = (top ? r2 : r) * Math.sqrt(rand())
      const th = rand() * 2 * Math.PI
      a = rr * Math.cos(th); b = rr * Math.sin(th); u = top ? h / 2 : -h / 2
    } else {
      const th = rand() * 2 * Math.PI
      u = (rand() - 0.5) * h
      const rr = r + (r2 - r) * (u / h + 0.5)
      a = rr * Math.cos(th); b = rr * Math.sin(th)
    }
    if (axis === "y") add(c, cx + a, cy + u, cz + b, t)
    else if (axis === "x") add(c, cx + u, cy + a, cz + b, t)
    else add(c, cx + a, cy + b, cz + u, t)
  }
}

/** Box surface, area-weighted. */
function box(c: Cloud, [cx, cy, cz]: V3, [w, h, d]: V3, n: number, t: number) {
  const faces = [w * h, w * h, w * d, w * d, h * d, h * d]
  const total = faces.reduce((s, f) => s + f, 0)
  for (let i = 0; i < n; i++) {
    let k = rand() * total, f = 0
    while (k > faces[f]) k -= faces[f++]
    const u = rand() - 0.5, v = rand() - 0.5
    const [x, y, z] =
      f < 2 ? [u * w, v * h, (f ? 0.5 : -0.5) * d]
      : f < 4 ? [u * w, (f === 3 ? 0.5 : -0.5) * h, v * d]
      : [(f === 5 ? 0.5 : -0.5) * w, u * h, v * d]
    add(c, cx + x, cy + y, cz + z, t)
  }
}

/** A thin tube along a polyline (dense, for outlines and rods). */
function tube(c: Cloud, pts: V3[], r: number, n: number, t: number) {
  const seg: number[] = []
  let total = 0
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])
    seg.push(l); total += l
  }
  for (let i = 0; i < n; i++) {
    let k = rand() * total, s = 0
    while (s < seg.length - 1 && k > seg[s]) k -= seg[s++]
    const f = seg[s] ? k / seg[s] : 0
    const a = pts[s], b = pts[s + 1]
    add(c, a[0] + (b[0] - a[0]) * f + gauss() * r, a[1] + (b[1] - a[1]) * f + gauss() * r, a[2] + (b[2] - a[2]) * f + gauss() * r, t)
  }
}

/** Points along an arc/circle. plane: which axis the circle's normal points along. */
function arc(c: Cloud, [cx, cy, cz]: V3, R: number, a0: number, a1: number, n: number, t: number, plane: "x" | "y" | "z" = "z", r = 0.004) {
  const pts: V3[] = []
  for (let i = 0; i <= 64; i++) {
    const a = a0 + ((a1 - a0) * i) / 64
    const p = Math.cos(a) * R, q = Math.sin(a) * R
    pts.push(plane === "z" ? [cx + p, cy + q, cz] : plane === "y" ? [cx + p, cy, cz + q] : [cx, cy + q, cz + p])
  }
  tube(c, pts, r, n, t)
}

/** Cone surface (apex up). */
function cone(c: Cloud, [cx, cy, cz]: V3, r: number, h: number, n: number, t: (y01: number) => number) {
  for (let i = 0; i < n; i++) {
    const v = Math.sqrt(rand()) // more area near the base
    const th = rand() * 2 * Math.PI
    const rr = r * v
    add(c, cx + rr * Math.cos(th), cy + h * (1 - v), cz + rr * Math.sin(th), t(1 - v))
  }
}

// ── the objects ──────────────────────────────────────────────────────────────

type Obj = { label: string; tilt: V3; build: (c: Cloud) => void }

const OBJECTS: Obj[] = [
  {
    label: "Cricket",
    tilt: [0, 0, -0.45],
    build: (c) => {
      box(c, [0, -0.13, 0], [0.17, 0.56, 0.05], 900, 0.5)
      tube(c, [[0, -0.38, -0.035], [0, 0.1, -0.035]], 0.016, 220, 0.45) // spine on the back
      const z = 0.027
      tube(c, [[-0.085, 0.15, z], [-0.085, -0.41, z], [0.085, -0.41, z], [0.085, 0.15, z], [-0.085, 0.15, z]], 0.004, 420, 0.95)
      cylinder(c, [0, 0.33, 0], 0.026, 0.36, 320, 0.6)
      for (let k = 0; k < 6; k++) arc(c, [0, 0.2 + k * 0.05, 0], 0.03, 0, 2 * Math.PI, 50, 0.95, "y")
      ellipsoid(c, [0, 0.52, 0], [0.032, 0.02, 0.032], 50, 0.9)
    },
  },
  {
    label: "Trident lab",
    tilt: [0, 0, 0.12],
    build: (c) => {
      cylinder(c, [0, -0.13, 0], 0.016, 0.68, 280, 0.55, "y", false)
      for (let k = 0; k < 4; k++) arc(c, [0, -0.08 + k * 0.035, 0], 0.02, 0, 2 * Math.PI, 40, 0.9, "y")
      const bar: V3[] = []
      for (let i = 0; i <= 20; i++) {
        const x = -0.16 + (0.32 * i) / 20
        bar.push([x, 0.2 + 0.09 * (x / 0.16) ** 2, 0])
      }
      tube(c, bar, 0.013, 300, 0.7)
      tube(c, [[0, 0.2, 0], [0, 0.44, 0]], 0.013, 160, 0.7)
      tube(c, [[-0.16, 0.29, 0], [-0.17, 0.42, 0]], 0.012, 110, 0.7)
      tube(c, [[0.16, 0.29, 0], [0.17, 0.42, 0]], 0.012, 110, 0.7)
      for (const [x, y] of [[0, 0.44], [-0.17, 0.42], [0.17, 0.42]]) {
        cone(c, [x, y, 0], 0.036, 0.09, 90, () => 1)
      }
      ellipsoid(c, [0, -0.48, 0], [0.026, 0.02, 0.026], 50, 0.9)
    },
  },
  {
    label: "Berkeley",
    tilt: [0, 0, 0],
    build: (c) => {
      ellipsoid(c, [0, 0, 0], [0.24, 0.22, 0.21], 1150, (n) => 0.32 + 0.3 * Math.max(0, n[2]))
      for (const s of [-1, 1]) {
        ellipsoid(c, [s * 0.17, 0.18, -0.02], [0.075, 0.075, 0.05], 200, 0.5)
        ellipsoid(c, [s * 0.17, 0.18, 0.025], [0.04, 0.04, 0.01], 60, 0.9)
        ellipsoid(c, [s * 0.085, 0.05, 0.185], [0.02, 0.022, 0.012], 60, 1)
      }
      ellipsoid(c, [0, -0.07, 0.165], [0.1, 0.075, 0.07], 300, 0.65)
      ellipsoid(c, [0, -0.035, 0.235], [0.036, 0.026, 0.02], 80, 1)
      tube(c, [[-0.04, -0.1, 0.225], [0, -0.115, 0.232], [0.04, -0.1, 0.225]], 0.003, 60, 0.95)
    },
  },
  {
    label: "AI + Security",
    tilt: [0, 0, 0],
    build: (c) => {
      box(c, [0, -0.11, 0], [0.32, 0.26, 0.11], 1000, 0.45)
      const z = 0.056
      tube(c, [[-0.16, 0.02, z], [-0.16, -0.24, z], [0.16, -0.24, z], [0.16, 0.02, z], [-0.16, 0.02, z]], 0.004, 360, 0.9)
      const sh: V3[] = [[-0.1, 0.02, 0], [-0.1, 0.12, 0]]
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI - (Math.PI * i) / 24
        sh.push([0.1 * Math.cos(a), 0.12 + 0.1 * Math.sin(a), 0])
      }
      sh.push([0.1, 0.02, 0])
      tube(c, sh, 0.02, 520, 0.7)
      arc(c, [0, -0.08, z + 0.002], 0.028, 0, 2 * Math.PI, 70, 1, "z", 0.003)
      tube(c, [[0, -0.1, z + 0.002], [0, -0.17, z + 0.002]], 0.008, 60, 1)
    },
  },
  {
    label: "Dogsitting",
    tilt: [0, -0.5, 0],
    build: (c) => {
      ellipsoid(c, [0, 0, 0], [0.22, 0.11, 0.1], 900, (n) => 0.3 + 0.35 * Math.max(0, n[1]))
      ellipsoid(c, [0.25, 0.12, 0], [0.09, 0.085, 0.08], 420, (n) => 0.35 + 0.3 * Math.max(0, n[0]))
      ellipsoid(c, [0.34, 0.09, 0], [0.065, 0.042, 0.048], 160, 0.55)
      ellipsoid(c, [0.405, 0.1, 0], [0.02, 0.017, 0.02], 50, 1)
      for (const s of [-1, 1]) {
        ellipsoid(c, [0.29, 0.155, s * 0.058], [0.013, 0.013, 0.008], 30, 1)
        ellipsoid(c, [0.21, 0.13, s * 0.085], [0.03, 0.075, 0.022], 160, 0.6) // floppy ear
      }
      for (const [x, z] of [[0.13, 0.06], [0.13, -0.06], [-0.13, 0.06], [-0.13, -0.06]]) {
        cylinder(c, [x, -0.15, z], 0.03, 0.17, 160, 0.45)
        ellipsoid(c, [x + 0.015, -0.235, z], [0.035, 0.015, 0.03], 40, 0.8) // paw
      }
      tube(c, [[-0.2, 0.03, 0], [-0.28, 0.1, 0], [-0.31, 0.19, 0], [-0.29, 0.25, 0]], 0.018, 220, 0.6)
      arc(c, [0.16, 0.06, 0], 0.085, 0, 2 * Math.PI, 110, 1, "x", 0.007) // collar
      ellipsoid(c, [0.2, -0.03, 0], [0.012, 0.016, 0.012], 30, 1) // tag
    },
  },
]

/** Build every object once, centred and scaled to the same size. */
function buildGeometries() {
  return OBJECTS.map((o) => {
    const c: Cloud = { pos: [], tone: [] }
    o.build(c)
    const p = new Float32Array(c.pos)
    let r = 0
    for (let i = 0; i < p.length; i += 3) r = Math.max(r, Math.hypot(p[i], p[i + 1], p[i + 2]))
    const s = 0.38 / r
    for (let i = 0; i < p.length; i++) p[i] *= s
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(p, 3))
    g.setAttribute("tone", new THREE.BufferAttribute(new Float32Array(c.tone), 1))
    return g
  })
}

// ── rendering ────────────────────────────────────────────────────────────────

const vertex = /* glsl */ `
  attribute float tone;
  uniform float uSize;
  uniform float uFocus;   // 1 for the object at the front
  uniform vec2 uMouse;    // cursor in canvas NDC
  uniform float uPush;
  uniform float uTime;
  varying float vAlpha;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // ring depth: the front of the ring is about 2.8 from the camera, the back about 5.4
    float depth = clamp((mv.z + 5.6) / 2.8, 0.0, 1.0);

    vec4 clip = projectionMatrix * mv;
    vec2 d = clip.xy / clip.w - uMouse;
    float dist = length(d);
    float f = smoothstep(0.22, 0.0, dist) * uPush * smoothstep(0.55, 0.85, depth);
    float h = hash(position);
    if (dist > 1e-4) mv.xy += normalize(d) * f * (0.09 + 0.05 * h);
    mv.z += f * f * 0.2;
    mv.y += sin(uTime * 1.3 + h * 6.283) * 0.002;

    gl_Position = projectionMatrix * mv;
    vAlpha = clamp((0.12 + 0.9 * tone) * (0.12 + 0.88 * pow(depth, 1.6)) * (0.7 + 0.4 * uFocus) + f * 0.3, 0.0, 1.0);
    gl_PointSize = uSize * (0.75 + 0.5 * tone) * (0.9 + 0.35 * uFocus);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.15, d) * vAlpha);
  }
`

type Pointer = { x: number; y: number }
const RADIUS = 1.3

function Ring({
  color,
  still,
  pointer,
  onFocus,
}: {
  color: string
  still: boolean
  pointer: React.RefObject<Pointer>
  onFocus?: (label: string) => void
}) {
  const geos = React.useMemo(() => buildGeometries(), [])
  const ring = React.useRef<THREE.Group>(null)
  const items = React.useRef<(THREE.Group | null)[]>([])
  const spinners = React.useRef<(THREE.Object3D | null)[]>([])
  const mats = React.useRef<(THREE.ShaderMaterial | null)[]>([])
  const [uniforms] = React.useState(() =>
    OBJECTS.map(() => ({
      uSize: { value: 2.2 * Math.min(window.devicePixelRatio, 2) },
      uFocus: { value: 0 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uPush: { value: 0 },
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    }))
  )
  const state = React.useRef({ angle: 0, speed: 0.22, focus: -1 })

  React.useEffect(() => {
    mats.current.forEach((m) => m?.uniforms.uColor.value.set(color))
  }, [color])

  useFrame((_, delta) => {
    const g = ring.current
    if (!g) return
    const ptr = pointer.current
    const over = Math.abs(ptr.x) < 1 && Math.abs(ptr.y) < 1
    const near = Math.abs(ptr.x) < 2.5 && Math.abs(ptr.y) < 2.5
    const clamp = (v: number) => Math.max(-1, Math.min(1, v))
    const st = state.current

    // spin: steady by default; cursor left/right over the ring steers it
    const target = still ? 0 : over ? 0.22 + clamp(ptr.x) * 0.9 : 0.22
    st.speed += (target - st.speed) * Math.min(1, delta * 3)
    st.angle += st.speed * delta

    // tilt toward the cursor
    const tx = 0.42 + (near ? clamp(-ptr.y) * 0.12 : 0)
    const tz = near ? clamp(-ptr.x) * 0.06 : 0
    g.rotation.x += (tx - g.rotation.x) * Math.min(1, delta * 3)
    g.rotation.z += (tz - g.rotation.z) * Math.min(1, delta * 3)

    let best = 0, bestZ = -Infinity
    OBJECTS.forEach((o, i) => {
      const a = st.angle + (i / OBJECTS.length) * Math.PI * 2
      const x = Math.sin(a) * RADIUS
      const z = Math.cos(a) * RADIUS
      const item = items.current[i]
      if (item) item.position.set(x, 0, z)
      if (z > bestZ) { bestZ = z; best = i }
      const front = THREE.MathUtils.smoothstep(z, RADIUS * 0.55, RADIUS)
      const sp = spinners.current[i]
      if (sp && !still) sp.rotation.y += delta * (0.35 + 0.6 * front)
      if (item) item.scale.setScalar(0.85 + 0.3 * front)
      const m = mats.current[i]
      if (m) {
        m.uniforms.uFocus.value += (front - m.uniforms.uFocus.value) * Math.min(1, delta * 6)
        m.uniforms.uMouse.value.set(ptr.x, ptr.y)
        m.uniforms.uPush.value += ((over && !still ? 1 : 0) - m.uniforms.uPush.value) * Math.min(1, delta * 6)
        if (!still) m.uniforms.uTime.value += delta
      }
    })
    if (best !== st.focus) {
      st.focus = best
      onFocus?.(OBJECTS[best].label)
    }
  })

  return (
    <group ref={ring}>
      {OBJECTS.map((o, i) => (
        <group key={o.label} ref={(el) => { items.current[i] = el }}>
          <group rotation={o.tilt}>
            <points ref={(el) => { spinners.current[i] = el }} geometry={geos[i]}>
              <shaderMaterial
                ref={(el) => { mats.current[i] = el }}
                vertexShader={vertex}
                fragmentShader={fragment}
                uniforms={uniforms[i]}
                transparent
                depthWrite={false}
              />
            </points>
          </group>
        </group>
      ))}
    </group>
  )
}

export default function ObjectRing({ onFocus }: { onFocus?: (label: string) => void }) {
  const { resolvedTheme } = useTheme()
  const [still, setStill] = React.useState(false)
  const wrap = React.useRef<HTMLDivElement>(null)
  const pointer = React.useRef<Pointer>({ x: 9, y: 9 })

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setStill(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  React.useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const r = wrap.current?.getBoundingClientRect()
      if (!r || !r.width) return
      pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1
      pointer.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1)
    }
    const onLeave = () => {
      pointer.current.x = 9
      pointer.current.y = 9
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div ref={wrap} className="size-full">
      <Canvas camera={{ position: [0, 0.1, 4.1], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Ring color={resolvedTheme === "light" ? "#2a2d35" : "#e4e6ec"} still={still} pointer={pointer} onFocus={onFocus} />
      </Canvas>
    </div>
  )
}
