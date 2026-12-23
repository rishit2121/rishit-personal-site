"use client"

import * as React from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useTheme } from "next-themes"
import * as THREE from "three"

const COUNT = 2400

/** Evenly spaced points on a unit sphere (Fibonacci lattice). */
function fibonacciSphere(n: number) {
  const pos = new Float32Array(n * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const t = golden * i
    pos.set([Math.cos(t) * r, y, Math.sin(t) * r], i * 3)
  }
  return pos
}

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform vec3 uHit;    // where the cursor touches the sphere (object space)
  uniform float uOpen;  // 0 = closed, 1 = fully opened
  varying float vDepth;
  varying float vLift;
  void main() {
    vec3 p = position;

    // slow travelling ripple across the surface
    float wave = sin(p.y * 6.0 + uTime * 0.9) * sin(p.x * 5.0 - uTime * 0.6) * 0.022;
    p *= 1.0 + wave;

    // Open a crater under the cursor: nearby points peel outward and away
    // from the hit point, leaving a hole you can see into.
    float d = distance(position, uHit);
    float f = smoothstep(0.42, 0.0, d) * uOpen;
    vec3 away = position - uHit * dot(position, uHit); // tangent direction away from the hit
    float len = length(away);
    if (len > 1e-4) away /= len;
    p += away * f * 0.22 + position * f * f * 0.32;
    vLift = f;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = clamp((mv.z + 4.0) / 2.0, 0.0, 1.0); // 0 = back, 1 = front
    gl_PointSize = uSize * (0.55 + vDepth * 0.6 + f * 0.5);
    gl_Position = projectionMatrix * mv;
  }
`

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vDepth;
  varying float vLift;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.2, d) * mix(0.12, 0.85, vDepth);
    alpha = mix(alpha, 1.0, vLift * 0.6); // peeled points glow a little brighter
    gl_FragColor = vec4(uColor, alpha);
  }
`

type Pointer = { x: number; y: number }

const SPHERE = new THREE.Sphere(new THREE.Vector3(), 1)

function Dots({ color, still, pointer }: { color: string; still: boolean; pointer: React.RefObject<Pointer> }) {
  const ref = React.useRef<THREE.Points>(null)
  const material = React.useRef<THREE.ShaderMaterial>(null)
  const positions = React.useMemo(() => fibonacciSphere(COUNT), [])
  // Created once; per-frame values are written through the material ref.
  const [uniforms] = React.useState(() => ({
    uTime: { value: 0 },
    uSize: { value: 3.2 * Math.min(window.devicePixelRatio, 2) },
    uHit: { value: new THREE.Vector3(0, 0, 1) },
    uOpen: { value: 0 },
    uColor: { value: new THREE.Color(color) },
  }))
  const [scratch] = React.useState(() => ({
    raycaster: new THREE.Raycaster(),
    ndc: new THREE.Vector2(),
    hit: new THREE.Vector3(),
  }))

  React.useEffect(() => {
    material.current?.uniforms.uColor.value.set(color)
  }, [color])

  useFrame(({ camera }, delta) => {
    const pts = ref.current
    const mat = material.current
    if (!pts || !mat) return
    const ptr = pointer.current
    const k = Math.min(1, delta * 8)

    // Raycast the cursor onto the unit sphere.
    scratch.ndc.set(ptr.x, ptr.y)
    scratch.raycaster.setFromCamera(scratch.ndc, camera)
    const hit = !still && scratch.raycaster.ray.intersectSphere(SPHERE, scratch.hit)

    const { uHit, uOpen, uTime } = mat.uniforms
    if (hit) {
      pts.worldToLocal(scratch.hit).normalize()
      // Glide toward the new spot rather than snapping.
      if (uOpen.value < 0.05) uHit.value.copy(scratch.hit)
      else uHit.value.lerp(scratch.hit, k).normalize()
    }
    uOpen.value += ((hit ? 1 : 0) - uOpen.value) * k

    if (!still) {
      uTime.value += delta
      pts.rotation.y += delta * 0.08 * (1 - uOpen.value * 0.7) // slow down while you're poking it
    }

    // Lean gently toward the pointer while it's nearby; otherwise settle back to rest.
    const near = Math.abs(ptr.x) < 3 && Math.abs(ptr.y) < 3
    const clamp = (v: number) => Math.max(-1, Math.min(1, v))
    const tx = 0.3 + (near ? clamp(-ptr.y) * 0.25 : 0)
    const tz = near ? clamp(-ptr.x) * 0.15 : 0
    pts.rotation.x += (tx - pts.rotation.x) * 0.04
    pts.rotation.z += (tz - pts.rotation.z) * 0.04
  })

  return (
    <points ref={ref} rotation={[0.3, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  )
}

export default function DotSphere() {
  const { resolvedTheme } = useTheme()
  const [still, setStill] = React.useState(false)
  const wrap = React.useRef<HTMLDivElement>(null)
  // Pointer in normalized coords relative to this canvas (−1…1 across it, larger outside).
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
      <Canvas camera={{ position: [0, 0, 3], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Dots color={resolvedTheme === "light" ? "#3a3d46" : "#d9dbe2"} still={still} pointer={pointer} />
      </Canvas>
    </div>
  )
}
