import { useEffect, useRef } from 'react'

// RideOut's entrance, scrubbed by the scroll while its stage is pinned:
// a road runs to the horizon and three riders come up it in formation,
// growing as they near, then ride past the bottom of the screen.
// Drawn on one 2D canvas with a simple road projection, so the riders and
// the road always agree. The riders bob a little while it is on screen.

const riders = [
  // image, lane (-1 left, 0 centre, 1 right), when it sets off (0-1 of the scroll)
  { src: '/media/rideout-rider-1.webp', lane: 0, start: 0.04 },
  { src: '/media/rideout-rider-2.webp', lane: -1, start: 0.13 },
  { src: '/media/rideout-rider-3.webp', lane: 1, start: 0.17 },
]

const FAR = 46 // where a rider appears, in road units ahead of the camera
const NEAR = 0.55 // past this the rider has left the bottom of the screen
const RIDE = 0.72 // share of the scroll one rider takes to arrive and pass

export default function RideIntro({ tagline }) {
  const ref = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const node = ref.current
    const board = canvas.current
    if (!node || !board) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) node.classList.add('is-still')
    const ctx = board.getContext('2d')
    const images = riders.map((rider) => {
      const img = new Image()
      img.src = rider.src
      img.onload = () => draw(performance.now())
      return img
    })

    let width = 0
    let height = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = board.clientWidth
      height = board.clientHeight
      board.width = Math.round(width * dpr)
      board.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const progress = () => {
      if (reduce) return 0.42
      const box = node.getBoundingClientRect()
      const travel = box.height - window.innerHeight
      return Math.min(1, Math.max(0, -box.top / travel))
    }

    const draw = (now) => {
      if (!width) return
      const p = progress()
      node.style.setProperty('--ride', p.toFixed(4))
      ctx.clearRect(0, 0, width, height)

      // Projection: a point z ahead sits at y = horizon + focal / z.
      const horizon = height * 0.36
      const focal = height - horizon // z = 1 lands on the bottom edge
      const roadHalf = (width < 700 ? 0.46 : 0.3) * width // half-width at z = 1
      const cx = width / 2
      const y = (z) => horizon + focal / z
      const half = (z) => roadHalf / z

      // Asphalt, fading into the distance.
      const fade = ctx.createLinearGradient(
        0,
        horizon,
        0,
        horizon + height * 0.16,
      )
      fade.addColorStop(0, 'rgba(90, 90, 90, 0)')
      fade.addColorStop(1, 'rgba(90, 90, 90, 1)')
      ctx.fillStyle = fade
      ctx.beginPath()
      ctx.moveTo(cx, horizon)
      ctx.lineTo(cx + roadHalf * 1.08, height)
      ctx.lineTo(cx - roadHalf * 1.08, height)
      ctx.closePath()
      ctx.fill()

      // Black kerbs and white edge lines, as in the app's road art.
      const edge = (k, colour, w) => {
        ctx.strokeStyle = colour
        ctx.lineWidth = w
        ctx.beginPath()
        ctx.moveTo(cx, horizon)
        ctx.lineTo(cx + roadHalf * k, height)
        ctx.moveTo(cx, horizon)
        ctx.lineTo(cx - roadHalf * k, height)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      edge(1.08, '#111', Math.max(3, roadHalf * 0.025))
      edge(0.9, '#f4f4f0', Math.max(2, roadHalf * 0.018))

      // Centre dashes. The camera backs away in front of the riders,
      // so the dashes flow toward the horizon as the page scrolls.
      const gap = 4
      const dash = 1.6
      const offset = (p * 60) % gap
      for (let z0 = 1 - offset; z0 < FAR; z0 += gap) {
        const a = Math.max(z0, 0.7)
        const b = a + dash
        const fog = Math.min(1, Math.max(0, 1 - b / FAR) * 1.6)
        ctx.fillStyle = `rgba(244, 244, 240, ${fog})`
        const wa = half(a) * 0.035
        const wb = half(b) * 0.035
        ctx.beginPath()
        ctx.moveTo(cx - wa, y(a))
        ctx.lineTo(cx + wa, y(a))
        ctx.lineTo(cx + wb, y(b))
        ctx.lineTo(cx - wb, y(b))
        ctx.closePath()
        ctx.fill()
      }

      // Riders, far ones first.
      const placed = riders
        .map((rider, i) => {
          const t = Math.min(1, Math.max(0, (p - rider.start) / RIDE))
          // Ease so they close in slowly from far, then rush past.
          const z = FAR * Math.pow(NEAR / FAR, Math.pow(t, 0.85))
          return { rider, img: images[i], t, z, i }
        })
        .filter((r) => r.t > 0 && r.t < 1)
        .sort((a, b) => b.z - a.z)

      for (const { rider, img, z, i } of placed) {
        if (!img.complete || !img.naturalWidth) continue
        const s = 1 / z
        const ground = y(z)
        const size = roadHalf * 1.25 * s // drawn image size (the art fills ~56%)
        const x = cx + rider.lane * roadHalf * 0.5 * s
        const bob = reduce ? 0 : Math.sin(now / 140 + i * 2.1) * size * 0.006
        const fog = Math.min(1, Math.max(0, (FAR - z) / (FAR * 0.25)))
        ctx.globalAlpha = fog
        // A soft shadow grounds each bike on the road.
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
        ctx.beginPath()
        ctx.ellipse(x, ground, size * 0.22, size * 0.035, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.drawImage(
          img,
          x - size / 2,
          ground - size * 0.965 + bob,
          size,
          size,
        )
        ctx.globalAlpha = 1
      }
    }

    let visible = false
    let frame = 0
    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      if (visible && !document.hidden) draw(now)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(node)
    resize()
    const onResize = () => {
      resize()
      draw(performance.now())
    }
    window.addEventListener('resize', onResize)
    if (reduce) draw(0)
    else frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="ride-intro" ref={ref}>
      <div className="ride-stage">
        <p className="ride-tagline">{tagline}</p>
        <canvas
          ref={canvas}
          role="img"
          aria-label="Three RideOut riders coming up the road together"
        />
      </div>
    </div>
  )
}
