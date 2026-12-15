import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { MARK_A, MARK_B, MARK_C } from '../mark'

/**
 * The first screen: the flat Telqai logo rises into a solid letter, then works as an agent.
 * A message enters the cut at the top, passes the three ports, and leaves at the tip.
 * z points out of the page; the logo lies in the xy plane.
 */
const GROUND = '#e6eef8'
const INDIGO = '#2b2b90'
const CYAN = '#10b6f2'
const HEIGHT = 1.5

const X = (v: number) => (v - 550) / 100
const Y = (v: number) => -(v - 660) / 100
const at = (x: number, y: number, z = 0) => new THREE.Vector3(X(x), Y(y), z)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

function shapeFrom(d: string) {
  const shape = new THREE.Shape()
  let x = 0
  let y = 0
  for (const token of d.match(/[MLHVCZ][^MLHVCZ]*/g) ?? []) {
    const n = (token.slice(1).match(/-?[\d.]+/g) ?? []).map(Number)
    switch (token[0]) {
      case 'M': [x, y] = n; shape.moveTo(X(x), Y(y)); break
      case 'L': [x, y] = n; shape.lineTo(X(x), Y(y)); break
      case 'H': x = n[0]; shape.lineTo(X(x), Y(y)); break
      case 'V': y = n[0]; shape.lineTo(X(x), Y(y)); break
      case 'C':
        shape.bezierCurveTo(X(n[0]), Y(n[1]), X(n[2]), Y(n[3]), X(n[4]), Y(n[5]))
        x = n[4]; y = n[5]
    }
  }
  return shape
}

/** Straight runs joined by small arcs, so the camera turns a corner instead of drifting round it. */
function roundedPath(points: THREE.Vector3[], radius: number) {
  const path = new THREE.CurvePath<THREE.Vector3>()
  let from = points[0]
  for (let i = 1; i < points.length - 1; i++) {
    const inDir = points[i].clone().sub(points[i - 1]).normalize()
    const outDir = points[i + 1].clone().sub(points[i]).normalize()
    const a = points[i].clone().addScaledVector(inDir, -radius)
    const b = points[i].clone().addScaledVector(outDir, radius)
    path.add(new THREE.LineCurve3(from, a))
    path.add(new THREE.QuadraticBezierCurve3(a, points[i].clone(), b))
    from = b
  }
  path.add(new THREE.LineCurve3(from, points[points.length - 1]))
  return path
}

export interface Anchors { x: number; y: number }

export interface World {
  setScroll(p: number): void
  setPointer(x: number, y: number): void
  resize(): void
  dispose(): void
}

interface Options {
  still: boolean
  /** Screen positions of: message, model, memory, tools, reply. */
  onAnchors(points: Anchors[]): void
  /** 0 nothing yet, 1 message in, 2 model, 3 memory, 4 tools, 5 reply sent. */
  onPhase(phase: number): void
}

const LOOP = 9

export function createWorld(canvas: HTMLCanvasElement, opts: Options): World {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.NoToneMapping

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(GROUND)
  scene.fog = new THREE.Fog(GROUND, 60, 90)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.3
  const camera = new THREE.PerspectiveCamera(26, 1, 0.02, 200)

  const sun = new THREE.DirectionalLight('#ffffff', 2.5)
  sun.position.set(-9, 11, 15)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.radius = 7
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 45 })
  scene.add(sun)

  scene.add(new THREE.HemisphereLight('#dfe8ff', '#8fa4ff', 0.55))

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.ShadowMaterial({ color: '#1b2a66', opacity: 0.2 }),
  )
  ground.receiveShadow = true
  scene.add(ground)

  // the letter
  const indigo = new THREE.MeshPhysicalMaterial({ color: INDIGO, roughness: 0.62, clearcoat: 0.1, clearcoatRoughness: 0.4 })
  const blocks = [MARK_A, MARK_B, MARK_C].map((d) => {
    const geometry = new THREE.ExtrudeGeometry(shapeFrom(d), {
      depth: HEIGHT - 0.04, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelOffset: -0.03, bevelSegments: 4, curveSegments: 40,
    })
    const mesh = new THREE.Mesh(geometry, indigo)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  })

  // the three ports
  const makeCyan = () => new THREE.MeshPhysicalMaterial({ color: CYAN, roughness: 0.22, clearcoat: 1, emissive: CYAN, emissiveIntensity: 0.1 })
  const portZ = 0.75
  const makePort = (points: THREE.Vector3[], centre: THREE.Vector3) => {
    const group = new THREE.Group()
    const material = makeCyan()
    points.forEach((point, i) => {
      const joint = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), material)
      joint.position.copy(point)
      joint.castShadow = true
      group.add(joint)
      if (!points[i + 1]) return
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(point, points[i + 1]), 1, 0.13, 24), material)
      tube.castShadow = true
      group.add(tube)
    })
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.13, 28, 72), material)
    ring.position.copy(centre)
    ring.castShadow = true
    group.add(ring)
    scene.add(group)
    return { group, ring, material, centre }
  }
  const model = makePort([at(668, 399, portZ), at(788, 399, portZ)], at(829, 399, portZ))
  const memory = makePort([at(253, 523, portZ), at(253, 352, portZ), at(307, 352, portZ), at(306, 808, portZ)], at(305, 849, portZ))
  const tools = makePort([at(125, 280, portZ), at(125, 348, portZ)], at(125, 388, portZ))
  const ports = [model, memory, tools]

  // the route of one message through the letter
  const routeZ = 0.9
  const route = roundedPath(
    [at(813, -58, routeZ), at(703, 96, routeZ), at(650, 173, routeZ), at(480, 173, routeZ), at(480, 940, routeZ), at(683, 1100, routeZ), at(683, 1312, routeZ)],
    0.28,
  )
  route.arcLengthDivisions = 800
  const trailGeometry = new THREE.TubeGeometry(route, 900, 0.05, 12)
  const trailCount = trailGeometry.index!.count
  const trail = new THREE.Mesh(trailGeometry, new THREE.MeshBasicMaterial({ color: CYAN }))
  scene.add(trail)
  const signal = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 32), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.35 }))
  scene.add(signal)
  const anchors = [at(813, -58, routeZ), model.centre, memory.centre, tools.centre, at(683, 1312, routeZ)]

  let width = 1
  let height = 1
  let scroll = 0, eased = 0
  let born = opts.still ? 1 : 0
  let clock = opts.still ? LOOP * 0.86 : 0
  let phase = -1
  let pointerX = 0, pointerY = 0, px = 0, py = 0
  let raf = 0
  let last = 0
  let visible = true
  let shadowFrames = 0
  const eye = new THREE.Vector3()
  const look = new THREE.Vector3()

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // keep the whole letter in frame at any shape of canvas
    const fit = Math.max(1.2, 1.08 / camera.aspect)
    look.set(0.2, -0.1, 0)
    eye.set(-6.2, -7.4, 31 * fit)
    camera.fov = 26
    camera.updateProjectionMatrix()
    invalidate()
  }

  function update() {
    blocks.forEach((b, i) => { b.scale.z = 0.012 + 0.988 * ease(span(born, i * 0.12, 0.55 + i * 0.12)) })
    const grow = ease(span(born, 0.55, 0.95))
    ports.forEach((port) => { port.group.position.z = -portZ * (1 - grow) })

    const beat = (clock % LOOP) / LOOP
    const t = ease(span(beat, 0.06, 0.2)) * 0.22 + span(beat, 0.2, 0.62) * 0.46 + ease(span(beat, 0.62, 0.72)) * 0.32
    const alive = born >= 1
    signal.visible = trail.visible = alive
    route.getPointAt(clamp(t), signal.position)
    signal.scale.setScalar(1 - span(beat, 0.94, 1))
    trailGeometry.setDrawRange(0, Math.floor((trailCount * t) / 72) * 72)
    const starts = [0.2, 0.34, 0.48]
    ports.forEach((port, i) => {
      const lit = ease(span(beat, starts[i], starts[i] + 0.05)) * (1 - span(beat, 0.95, 1))
      port.material.emissiveIntensity = 0.1 + lit * 0.5
      port.ring.scale.setScalar(1 + Math.sin(span(beat, starts[i], starts[i] + 0.09) * Math.PI) * 0.16)
    })
    const next = !alive ? 0 : beat > 0.96 ? 0 : beat > 0.71 ? 5 : beat > starts[2] ? 4 : beat > starts[1] ? 3 : beat > starts[0] ? 2 : beat > 0.03 ? 1 : 0
    if (next !== phase) { phase = next; opts.onPhase(phase) }

    const sway = opts.still ? 0 : clock
    camera.position.set(eye.x + px * 3 + Math.sin(sway * 0.45) * 1.5 + eased * 5, eye.y + py * 2 + Math.cos(sway * 0.36) * 0.9 - 0.9 - eased * 9, eye.z - eased * 3)
    camera.lookAt(look)
    if (born < 1 || shadowFrames > 0) { renderer.shadowMap.needsUpdate = true; shadowFrames-- }
    renderer.render(scene, camera)
    camera.updateMatrixWorld()
    opts.onAnchors(anchors.map((point) => {
      const v = point.clone().project(camera)
      return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height }
    }))
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const elapsed = (now - last) / 1000
    if (elapsed < 0.015) return
    last = now
    const dt = Math.min(0.05, elapsed)
    if (born < 1) born = Math.min(1, born + dt / 1.9)
    else clock += dt
    eased += (scroll - eased) * (1 - Math.exp(-dt * 8))
    px += (pointerX - px) * (1 - Math.exp(-dt * 4))
    py += (pointerY - py) * (1 - Math.exp(-dt * 4))
    update()
  }
  function invalidate() {
    if (opts.still) { update(); return }
    if (!raf && visible) raf = requestAnimationFrame(frame)
  }
  function stop() { cancelAnimationFrame(raf); raf = 0 }

  renderer.shadowMap.autoUpdate = false
  shadowFrames = 3
  resize()

  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) invalidate(); else stop() })
  io.observe(canvas)

  return {
    setScroll(p) { scroll = clamp(p) },
    setPointer(x, y) { pointerX = x; pointerY = y },
    resize,
    dispose() {
      io.disconnect()
      stop()
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose() } })
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
