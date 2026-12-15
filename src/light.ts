import points from './light-points.json'

/**
 * Runs light through the Telqai letter on the first screen.
 *
 * The letter is a Blender render. Every stretch of its channel, and each of its three rings, was also
 * rendered alone as the only light in the scene; `light.webp` holds those passes side by side.
 * Adding them up here with changing weights moves real, rendered light through the letter.
 */

/** Where each pass sits in the picture (0..1): 24 along the channel from the top, then the three rings. */

const STOPS = points.route.length
const PLACES = [...points.route, ...points.ports]
const COLS = 6
const ROWS = 5
/** The part of the picture that the passes cover: x, y, width, height. */
const WINDOW = [0.16, 0.04, 0.7, 0.9]
/** The most passes one frame can mix: all of them. */
const MAX = PLACES.length
const LOOP = 6.4

const VERTEX = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0, 1); }`

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D base, passes;
uniform int count;
uniform float weight[${MAX}];
uniform vec2 cell[${MAX}];
in vec2 uv; out vec4 color;
const vec4 W = vec4(${WINDOW.map((v) => v.toFixed(3)).join()});
const vec3 CYAN = vec3(.006, .485, .905);
void main() {
  vec3 c = pow(texture(base, uv).rgb, vec3(2.2));
  vec2 q = (uv - W.xy) / W.zw;
  float light = 0.;
  if (all(greaterThan(q, vec2(.003))) && all(lessThan(q, vec2(.997))))
    for (int i = 0; i < count; i++) {
      float v = texture(passes, (cell[i] + q) / vec2(${COLS}, ${ROWS})).r;
      light += weight[i] * v * v * 16.;
    }
  float m = 1. - exp(-light * .85);
  c = c * (1. - .9 * m) + CYAN * m * 1.04 + clamp((light - 8.) / 30., 0., .35);
  color = vec4(pow(min(c, 1.), vec3(1. / 2.2)), 1);
}`

const load = async (src: string) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

export async function runLight(canvas: HTMLCanvasElement, still: boolean) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) throw new Error('No WebGL 2')
  const small = canvas.clientWidth * devicePixelRatio < 1000
  const [base, passes] = await Promise.all([load(small ? '/mark/base-900.webp' : '/mark/base.webp'), load(small ? '/mark/light-half.webp' : '/mark/light.webp')])

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Shader')
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  ;[base, passes].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    // the passes are grey, so one channel is enough
    if (unit) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, image)
    if (!unit) gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, unit ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  })
  const at = (name: string) => gl.getUniformLocation(program, name)
  gl.uniform1i(at('base'), 0)
  gl.uniform1i(at('passes'), 1)
  const [uCount, uWeight, uCell] = [at('count'), at('weight'), at('cell')]

  const hand = { x: 0.5, y: 0.5, toX: 0.5, toY: 0.5, on: 0, to: 0 }
  let clock = 0
  let last = 0
  let raf = 0

  /** One message through the letter: `t` seconds after it entered. */
  function pulse(t: number, out: number[]) {
    const head = -3 + t * 9
    if (head > STOPS + 22) return
    for (let i = 0; i < STOPS; i++) out[i] += i > head ? Math.exp(-(((i - head) / 0.9) ** 2)) : Math.exp(-(head - i) / 5)
    points.ports.forEach(([, y], i) => {
      // a ring answers when the light is level with it
      const stop = points.route.findIndex((r) => r[1] > y)
      const since = (head - stop) / 9
      if (since > 0) out[STOPS + i] += Math.min(1, since / 0.12) * Math.exp(-since * 1.5)
    })
  }

  function draw() {
    const w = new Array<number>(PLACES.length).fill(still ? 0.45 : 0)
    if (!still) {
      pulse(clock % LOOP, w)
      if (clock > LOOP / 2) pulse((clock + LOOP / 2) % LOOP, w)
      if (hand.on > 0.01) PLACES.forEach(([x, y], i) => { w[i] += hand.on * 0.9 * Math.exp(-((x - hand.x) ** 2 + (y - hand.y) ** 2) / 0.004) })
    }
    const top = w.map((value, i) => [value, i]).filter(([value]) => value > 0.03)
    if (top.length) {
      gl!.uniform1fv(uWeight, top.map(([value]) => value))
      gl!.uniform2fv(uCell, top.flatMap(([, i]) => [i % COLS, Math.floor(i / COLS)]))
    }
    gl!.uniform1i(uCount, top.length)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    clock += dt
    const k = 1 - Math.exp(-dt * 9)
    hand.x += (hand.toX - hand.x) * k
    hand.y += (hand.toY - hand.y) * k
    hand.on += (hand.to - hand.on) * (1 - Math.exp(-dt * 5))
    draw()
  }

  function resize() {
    const side = Math.round(Math.min(canvas.clientWidth * Math.min(devicePixelRatio, 2), 1500))
    if (canvas.width !== side) canvas.width = canvas.height = side
    gl!.viewport(0, 0, side, side)
    draw()
  }
  const onMove = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    hand.toX = (e.clientX - box.left) / box.width
    hand.toY = (e.clientY - box.top) / box.height
    const near = hand.toX > 0 && hand.toX < 1 && hand.toY > 0 && hand.toY < 1
    if (near && hand.on < 0.02) { hand.x = hand.toX; hand.y = hand.toY }
    hand.to = near ? 1 : 0
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf)
    if (entry.isIntersecting && !still) raf = requestAnimationFrame((now) => { last = now; frame(now) })
  })
  io.observe(canvas)
  if (!still) addEventListener('pointermove', onMove, { passive: true })

  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    removeEventListener('pointermove', onMove)
  }
}
