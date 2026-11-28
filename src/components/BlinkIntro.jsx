import { useEffect, useRef } from 'react'

// SentryDrive's entrance, scrubbed by the scroll while its stage is pinned.
// Heavy eyelids droop, catch themselves, then close. In the dark the
// FatigueSense alarm goes off, but only the driver hears it. The lids snap
// open on SentryDrive's live fleet screen, the driver's phone now a small
// part of it. All of it runs from numbers set here:
//   --lid    how far the eyelids are closed (0 open, 1 shut)
//   --alarm  the in-cab alert while the eyes are shut (0 to 1)
//   --swap   the phone stepping aside for the fleet screen (0 to 1, eased)
//   --q1, --q2, --ans  the three lines of text taking turns

const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)))
const smooth = (k) => k * k * (3 - 2 * k)
const easeOut = (k) => 1 - Math.pow(1 - k, 3)

// Droop, recover, then close for good; snap open at the end.
function lidAt(p) {
  if (p < 0.18) return 0.5 * smooth(seg(p, 0.06, 0.18))
  if (p < 0.26) return 0.5 - 0.38 * smooth(seg(p, 0.18, 0.26))
  if (p < 0.66) return 0.12 + 0.88 * smooth(seg(p, 0.26, 0.44))
  return 1 - easeOut(seg(p, 0.66, 0.75))
}

export default function BlinkIntro({ alert, fleet, tagline }) {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('is-still')
      return
    }
    let frame = 0
    let sounded = false
    const update = () => {
      frame = 0
      const box = node.getBoundingClientRect()
      const travel = box.height - window.innerHeight
      const p = Math.min(1, Math.max(0, -box.top / travel))
      const alarm = seg(p, 0.44, 0.5) * (1 - seg(p, 0.62, 0.68))
      // The phone buzzes once each time the alarm goes off, like the
      // hardware buzzer in the cab.
      if (alarm > 0.5 && !sounded) {
        sounded = true
        try {
          navigator.vibrate?.([120, 80, 120])
        } catch {
          // Vibration is a bonus; some browsers refuse it.
        }
      } else if (p < 0.4) sounded = false
      const set = (name, value) =>
        node.style.setProperty(name, value.toFixed(4))
      set('--lid', lidAt(p))
      set('--alarm', alarm)
      set('--swap', smooth(seg(p, 0.56, 0.66)))
      set('--q1', 1 - seg(p, 0.3, 0.38))
      set('--q2', seg(p, 0.4, 0.47) * (1 - seg(p, 0.63, 0.68)))
      set('--ans', seg(p, 0.72, 0.82))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="blink-intro" ref={ref} aria-hidden="true">
      <div className="blink-stage">
        <div className="blink-scene shell">
          <div className="blink-lines">
            <p className="blink-line blink-q1">
              <span>Heavy eyes, long road.</span>
            </p>
            <p className="blink-line blink-q2">
              <span>The phone sounds the alarm.</span>
              <span className="blink-dim">But only the driver hears it.</span>
            </p>
            <p className="blink-line blink-ans">
              <span>{tagline}</span>
              <span className="blink-sub">
                SentryDrive brings every driver’s alerts to one dispatch
                screen.
              </span>
            </p>
          </div>
          <div className="blink-object">
            <figure className="desk-window blink-fleet">
              <span className="desk-bar">
                <i />
                <i />
                <i />
                <b>SentryDrive · Live fleet</b>
              </span>
              <img src={fleet} alt="" width="1240" height="812" />
            </figure>
            <figure className="blink-phone">
              <img src={alert} alt="" width="816" height="818" />
            </figure>
            <p className="blink-alarm mono">
              <span>⚠ DROWSINESS DETECTED</span>
            </p>
          </div>
        </div>
        <div className="blink-lid blink-lid-top" />
        <div className="blink-lid blink-lid-bottom" />
      </div>
    </div>
  )
}
