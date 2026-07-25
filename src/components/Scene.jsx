import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, useMemo, useEffect, useState, Suspense } from 'react'
import * as THREE from 'three'

/* ------------------------------------------------------------------ */
/*  Simplex 3D noise (Ashima / Stefan Gustavson) for the aurora        */
/* ------------------------------------------------------------------ */
const NOISE_GLSL = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+1.0*C.xxx;
  vec3 x2=x0-i2+2.0*C.xxx;
  vec3 x3=x0-1.0+3.0*C.xxx;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(
      i.z+vec4(0.0,i1.z,i2.z,1.0))
    + i.y+vec4(0.0,i1.y,i2.y,1.0))
    + i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`

/* ------------------------------------------------------------------ */
/*  Section meta: label + accent colour per section                    */
/* ------------------------------------------------------------------ */
export const SECTIONS = ['hero', 'about', 'experience', 'work', 'skills', 'contact']
const SECTION_COLORS = [
  new THREE.Color('#7c5cff'), // hero  – violet
  new THREE.Color('#14e0c4'), // about – teal
  new THREE.Color('#ff5c8a'), // experience – pink (security / alert)
  new THREE.Color('#9b8cff'), // work – indigo
  new THREE.Color('#34e0a0'), // skills – green-teal
  new THREE.Color('#ff7aa8'), // contact – warm pink
]

/* ------------------------------------------------------------------ */
/*  Shape generators — each returns Float32Array(count*3)              */
/* ------------------------------------------------------------------ */
const TAU = Math.PI * 2

function sphere(count) {
  const a = new Float32Array(count * 3)
  const gold = Math.PI * (3 - Math.sqrt(5))
  const R = 2.3
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = gold * i
    a[i * 3] = Math.cos(th) * r * R
    a[i * 3 + 1] = y * R
    a[i * 3 + 2] = Math.sin(th) * r * R
  }
  return a
}

function helix(count) {
  const a = new Float32Array(count * 3)
  const nStrand = Math.floor(count * 0.4)
  const nRung = count - nStrand * 2
  const R = 1.35
  const H = 5.2
  const turns = 3
  for (let i = 0; i < nStrand; i++) {
    const t = i / nStrand
    const ang = t * turns * TAU
    const y = (t - 0.5) * H
    a[i * 3] = Math.cos(ang) * R
    a[i * 3 + 1] = y
    a[i * 3 + 2] = Math.sin(ang) * R
    const j = nStrand + i
    a[j * 3] = Math.cos(ang + Math.PI) * R
    a[j * 3 + 1] = y
    a[j * 3 + 2] = Math.sin(ang + Math.PI) * R
  }
  for (let i = 0; i < nRung; i++) {
    const t = i / nRung
    const ang = t * turns * TAU
    const y = (t - 0.5) * H
    const s = (i % 5) / 4 // 0..1 across the rung
    a[(nStrand * 2 + i) * 3] = Math.cos(ang) * R * (1 - 2 * s)
    a[(nStrand * 2 + i) * 3 + 1] = y
    a[(nStrand * 2 + i) * 3 + 2] = Math.sin(ang) * R * (1 - 2 * s)
  }
  return a
}

function shield(count) {
  const a = new Float32Array(count * 3)
  const topY = 1.0
  const shoulderY = 0.25
  const tipY = -1.5
  let n = 0
  let guard = 0
  while (n < count && guard < count * 60) {
    guard++
    const x = (Math.random() * 2 - 1) * 1.05
    const y = topY - Math.random() * (topY - tipY)
    let half
    if (y >= shoulderY) {
      half = 1.0 // straight upper body, slightly rounded top corners
      if (y > 0.8) half = 1.0 - (y - 0.8) * 2.5
    } else {
      half = 1.0 * (y - tipY) / (shoulderY - tipY) // taper to point
    }
    if (Math.abs(x) <= half) {
      a[n * 3] = x * 2.0
      a[n * 3 + 1] = y * 1.7
      a[n * 3 + 2] = (Math.random() * 2 - 1) * 0.28
      n++
    }
  }
  for (; n < count; n++) {
    a[n * 3] = a[(n - 1) * 3]
    a[n * 3 + 1] = a[(n - 1) * 3 + 1]
    a[n * 3 + 2] = a[(n - 1) * 3 + 2]
  }
  return a
}

function knot(count) {
  const a = new Float32Array(count * 3)
  const p = 2, q = 3
  const S = 1.6
  for (let i = 0; i < count; i++) {
    const u = (i / count) * TAU * 3
    const r = 0.5 * (2 + Math.cos(q * u))
    // tube volume
    const tubeA = (i * 0.37) % TAU
    const tr = 0.16
    a[i * 3] = (r * Math.cos(p * u) + Math.cos(tubeA) * tr) * S * 1.5
    a[i * 3 + 1] = (r * Math.sin(p * u) + Math.sin(tubeA) * tr) * S * 1.5
    a[i * 3 + 2] = (0.5 * Math.sin(q * u) + Math.cos(tubeA) * tr) * S * 1.5
  }
  return a
}

function lattice(count) {
  const a = new Float32Array(count * 3)
  const side = Math.ceil(Math.cbrt(count))
  const spacing = 4.2 / side
  const off = ((side - 1) * spacing) / 2
  let n = 0
  for (let x = 0; x < side && n < count; x++)
    for (let y = 0; y < side && n < count; y++)
      for (let z = 0; z < side && n < count; z++) {
        a[n * 3] = x * spacing - off
        a[n * 3 + 1] = y * spacing - off
        a[n * 3 + 2] = z * spacing - off
        n++
      }
  return a
}

function ring(count) {
  const a = new Float32Array(count * 3)
  const R = 2.2, r = 0.55
  for (let i = 0; i < count; i++) {
    const u = (i / count) * TAU * 1
    const v = (i * 0.61) % TAU
    a[i * 3] = (R + r * Math.cos(v)) * Math.cos(u)
    a[i * 3 + 1] = (R + r * Math.cos(v)) * Math.sin(u)
    a[i * 3 + 2] = r * Math.sin(v)
  }
  return a
}

/* ------------------------------------------------------------------ */
/*  Morphing point cloud — changes shape per active section            */
/* ------------------------------------------------------------------ */
function MorphCloud({ mouse, section }) {
  const COUNT = 6000
  const geom = useRef()
  const mat = useRef()
  const group = useRef()

  const targets = useMemo(
    () => [sphere(COUNT), helix(COUNT), shield(COUNT), knot(COUNT), lattice(COUNT), ring(COUNT)],
    []
  )

  const initial = useMemo(() => targets[0].slice(), [targets])
  const scales = useMemo(() => {
    const s = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) s[i] = Math.random()
    return s
  }, [])

  const color = useRef(SECTION_COLORS[0].clone())

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: SECTION_COLORS[0].clone() } }),
    []
  )

  useFrame((state, delta) => {
    if (!geom.current) return
    const arr = geom.current.attributes.position.array
    const tgt = targets[section.current] || targets[0]
    const f = Math.min(1, delta * 2.4)
    for (let i = 0; i < arr.length; i++) {
      arr[i] += (tgt[i] - arr[i]) * f
    }
    geom.current.attributes.position.needsUpdate = true

    // colour transition
    color.current.lerp(SECTION_COLORS[section.current] || SECTION_COLORS[0], Math.min(1, delta * 2))
    mat.current.uniforms.uColor.value.copy(color.current)
    mat.current.uniforms.uTime.value = state.clock.elapsedTime

    // gentle auto-rotation + mouse drift
    if (group.current) {
      group.current.rotation.y += delta * 0.12
      const tx = mouse.current.x * 0.5
      const ty = -mouse.current.y * 0.5
      group.current.rotation.x += (ty * 0.4 - group.current.rotation.x) * 0.03
      group.current.position.x += (tx + 1.5 - group.current.position.x) * 0.04
      group.current.position.y += (-mouse.current.y * 0.3 - group.current.position.y) * 0.04
    }
  })

  return (
    <group ref={group} position={[1.5, 0, 0]}>
      <points>
        <bufferGeometry ref={geom}>
          <bufferAttribute attach="attributes-position" count={COUNT} array={initial} itemSize={3} />
          <bufferAttribute attach="attributes-aScale" count={COUNT} array={scales} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={/* glsl */ `
            attribute float aScale;
            uniform float uTime;
            varying float vA;
            void main(){
              vec3 p = position;
              float tw = sin(uTime * 1.6 + aScale * 32.0);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_PointSize = (aScale * 3.2 + 1.0) * (60.0 / -mv.z);
              gl_Position = projectionMatrix * mv;
              vA = 0.4 + 0.6 * (tw * 0.5 + 0.5);
            }
          `}
          fragmentShader={/* glsl */ `
            precision highp float;
            uniform vec3 uColor;
            varying float vA;
            void main(){
              vec2 c = gl_PointCoord - 0.5;
              float d = length(c);
              if(d > 0.5) discard;
              float glow = smoothstep(0.5, 0.0, d);
              gl_FragColor = vec4(uColor + glow * 0.25, glow * vA);
            }
          `}
        />
      </points>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Aurora backdrop — accent tint shifts with the active section       */
/* ------------------------------------------------------------------ */
function Aurora({ mouse, section }) {
  const mat = useRef()
  const accent = useRef(SECTION_COLORS[0].clone())
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color('#3a2f7a') },
      uColorB: { value: new THREE.Color('#0d5f57') },
      uAccent: { value: SECTION_COLORS[0].clone() },
    }),
    []
  )

  useFrame((state, delta) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value = state.clock.elapsedTime
    mat.current.uniforms.uMouse.value.lerp(new THREE.Vector2(mouse.current.x, mouse.current.y), 0.05)
    accent.current.lerp(SECTION_COLORS[section.current] || SECTION_COLORS[0], Math.min(1, delta * 1.6))
    mat.current.uniforms.uAccent.value.copy(accent.current)
  })

  return (
    <mesh position={[0, 0, -6]} scale={[28, 16, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        depthWrite={false}
        vertexShader={/* glsl */ `
          varying vec2 vUv;
          void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
        `}
        fragmentShader={/* glsl */ `
          precision highp float;
          varying vec2 vUv;
          uniform float uTime;
          uniform vec2 uMouse;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          uniform vec3 uAccent;
          ${NOISE_GLSL}
          float fbm(vec3 p){
            float v=0.0,a=0.5;
            for(int i=0;i<5;i++){ v+=a*snoise(p); p*=2.0; a*=0.5; }
            return v;
          }
          void main(){
            vec2 uv = vUv;
            vec2 p = (uv - 0.5) * vec2(1.8, 1.0) + uMouse * 0.12;
            float t = uTime * 0.05;
            float n1 = fbm(vec3(p * 1.6, t));
            float n2 = fbm(vec3(p * 2.4 + n1, t * 1.3 + 4.0));
            float flow = fbm(vec3(p * 1.1 + vec2(n1, n2) * 0.8, t * 0.7));
            vec3 col = mix(uColorA, uColorB, smoothstep(-0.6, 0.6, n1));
            float ribbon = smoothstep(0.16, 0.0, abs(flow - 0.1));
            col = mix(col, uAccent, ribbon * 0.6);
            float d = length(uv - 0.5);
            col *= smoothstep(0.95, 0.15, d);
            col *= 0.34;
            col = pow(col, vec3(1.12));
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  )
}

function Rig({ mouse }) {
  useFrame((state) => {
    state.camera.position.x += (mouse.current.x * 0.5 - state.camera.position.x) * 0.03
    state.camera.position.y += (mouse.current.y * 0.5 - state.camera.position.y) * 0.03
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

const SHAPE_CAPTIONS = [
  ['Sphere', 'the whole picture'],
  ['Double helix', 'foundations & growth'],
  ['Shield', 'securing production'],
  ['Interlocked knot', 'full-stack systems'],
  ['Structured lattice', 'the tech stack'],
  ['Open ring', "let's connect"],
]

export default function Scene() {
  const mouse = useRef({ x: 0, y: 0 })
  const section = useRef(0)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onScroll = () => {
      const mid = window.innerHeight * 0.5
      let idx = 0
      for (let i = 0; i < SECTIONS.length; i++) {
        const el = document.getElementById(SECTIONS[i])
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= mid && r.bottom >= mid) { idx = i; break }
        if (r.top <= mid) idx = i
      }
      section.current = idx
      setActive((prev) => (prev === idx ? prev : idx))
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div className="scene-canvas">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => gl.setClearColor('#05060a', 1)}
      >
        <Suspense fallback={null}>
          <Aurora mouse={mouse} section={section} />
          <MorphCloud mouse={mouse} section={section} />
        </Suspense>
        <Rig mouse={mouse} />
      </Canvas>

      <div className="scene-caption" key={active}>
        <span className="scene-caption__shape">{SHAPE_CAPTIONS[active][0]}</span>
        <span className="scene-caption__meaning">{SHAPE_CAPTIONS[active][1]}</span>
      </div>
    </div>
  )
}
