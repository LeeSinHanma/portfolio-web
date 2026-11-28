import { useEffect, useRef } from 'react'

// A full-screen backdrop behind the story (hero, bridge, RideOut, Slash Hero,
// Tindahan System, SentryDrive).
// A domain-warped noise field drifts slowly; as the page scrolls from one
// [data-scene] section to the next its colours blend to that section's palette
// and the field warps harder through the change, then settles.
// It also hands the section's ink colour to the text through --story-ink.

const palettes = {
  hero: { a: '#0d0f0b', b: '#1b2313', c: '#55692a', ink: '#f1f1e9' },
  bridge: { a: '#10170d', b: '#25351a', c: '#8fae3d', ink: '#f1f1e9' },
  rideout: { a: '#c4d88a', b: '#e5efc2', c: '#8fb24c', ink: '#18200f' },
  slashhero: { a: '#0a120a', b: '#1d3019', c: '#d9a521', ink: '#f6f1da' },
  tindahan: { a: '#0b1324', b: '#16233f', c: '#2f63d8', ink: '#eef2fb' },
  sentrydrive: { a: '#0a0b0e', b: '#181a20', c: '#e8641f', ink: '#f3f1ec' },
}

const vertex = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`
const fragment = `
precision mediump float;
uniform vec2 r;
uniform float t;
uniform float w;
uniform vec3 a;
uniform vec3 b;
uniform vec3 c;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    v += amp * noise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / r;
  vec2 p = uv * vec2(r.x / r.y, 1.0) * 1.8;
  vec2 q = vec2(fbm(p + t * 0.05), fbm(p + vec2(5.2, 1.3) - t * 0.04));
  vec2 s = vec2(fbm(p + w * 3.0 * q + vec2(1.7, 9.2) + t * 0.07),
                fbm(p + w * 3.0 * q + vec2(8.3, 2.8) - t * 0.05));
  float f = fbm(p + w * 4.0 * s);
  vec3 col = mix(a, b, smoothstep(0.25, 0.85, f));
  col = mix(col, c, smoothstep(0.5, 1.0, f * length(s) * 1.2) * 0.9);
  col *= 0.94 + 0.06 * smoothstep(1.1, 0.2, length(uv - 0.5));
  gl_FragColor = vec4(col, 1.0);
}
`

const hex = (value) =>
  [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
const mixColour = (x, y, k) => x.map((v, i) => v + (y[i] - v) * k)
const toCss = (rgb) => `rgb(${rgb.map((v) => Math.round(v * 255)).join(' ')})`
const smooth = (k) => k * k * (3 - 2 * k)

function compile(gl) {
  const shader = (type, source) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader')
    return s
  }
  const program = gl.createProgram()
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex))
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link')
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  const loc = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u = (name) => gl.getUniformLocation(program, name)
  return { r: u('r'), t: u('t'), w: u('w'), a: u('a'), b: u('b'), c: u('c') }
}

export default function WarpBackground({ storyRef }) {
  const canvas = useRef(null)

  useEffect(() => {
    const story = storyRef.current
    const node = canvas.current
    if (!story || !node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scenes = [...story.querySelectorAll('[data-scene]')]
    const sets = scenes.map((el) => {
      const p = palettes[el.dataset.scene] || palettes.hero
      return { a: hex(p.a), b: hex(p.b), c: hex(p.c), ink: hex(p.ink) }
    })

    let gl = null
    let uniforms = null
    try {
      gl = node.getContext('webgl', {
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true,
      })
      if (gl) uniforms = compile(gl)
    } catch {
      gl = null
    }
    if (!gl) story.classList.add('story-flat')

    let visible = true
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(story)

    const resize = () => {
      // Half resolution: the field is soft, so this costs nothing visible.
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5
      node.width = Math.max(1, Math.round(node.clientWidth * scale))
      node.height = Math.max(1, Math.round(node.clientHeight * scale))
      if (gl) gl.viewport(0, 0, node.width, node.height)
    }
    resize()
    window.addEventListener('resize', resize)

    let lastY = window.scrollY
    let speed = 0
    let warp = 0.5
    let lastInk = ''
    let frame = 0
    const start = performance.now()

    const draw = (now) => {
      frame = requestAnimationFrame(draw)
      if (!visible || document.hidden) return
      const vh = window.innerHeight

      // Which scene we are in: blends to the next one as its top rises
      // from the bottom of the screen to the middle.
      let s = 0
      // A scene may move its blend window with data-blend-start / -end
      // (where its top sits, in screens: 1 = bottom edge, 0 = top edge).
      scenes.forEach((el, i) => {
        if (i === 0) return
        const top = el.getBoundingClientRect().top
        const from = parseFloat(el.dataset.blendStart ?? '1') * vh
        const to = parseFloat(el.dataset.blendEnd ?? '0.5') * vh
        if (top < from) {
          s = Math.max(s, i - 1 + Math.min(1, (from - top) / (from - to)))
        }
      })
      const i = Math.min(Math.floor(s), sets.length - 1)
      const j = Math.min(i + 1, sets.length - 1)
      const k = smooth(s - Math.floor(s))
      const from = sets[i]
      const to = sets[j]
      const a = mixColour(from.a, to.a, k)
      const b = mixColour(from.b, to.b, k)
      const c = mixColour(from.c, to.c, k)
      const ink = toCss(mixColour(from.ink, to.ink, k))
      if (ink !== lastInk) {
        story.style.setProperty('--story-ink', ink)
        story.style.setProperty('--story-ground', toCss(a))
        lastInk = ink
      }

      // The hero's line drifts up and out as the page leaves it.
      const out = Math.min(1, Math.max(0, window.scrollY / vh))
      story.style.setProperty('--hero-out', out.toFixed(3))

      const y = window.scrollY
      speed = speed * 0.9 + Math.abs(y - lastY) * 0.1
      lastY = y
      const target = reduce
        ? 0.6
        : 0.55 + 0.75 * Math.sin(Math.PI * k) + Math.min(0.6, speed * 0.012)
      warp += (target - warp) * 0.06

      if (!gl) return
      const t = reduce ? 12 : (now - start) / 1000
      gl.uniform2f(uniforms.r, node.width, node.height)
      gl.uniform1f(uniforms.t, t)
      gl.uniform1f(uniforms.w, warp)
      gl.uniform3fv(uniforms.a, a)
      gl.uniform3fv(uniforms.b, b)
      gl.uniform3fv(uniforms.c, c)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      window.removeEventListener('resize', resize)
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [storyRef])

  return (
    <div className="story-backdrop" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  )
}
