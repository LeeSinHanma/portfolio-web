import { useEffect, useRef } from 'react'

// Tindahan System's entrance, scrubbed by the scroll while its stage is pinned.
// A sari-sari store's paper lista fills in line by line, a red pen strikes
// every line, then the real app rises over the page and the question gives
// way to the answer. All of it runs from two numbers set here:
//   --lista  the scroll through the stage (0 to 1); each line works out its
//            own writing and strike from it in CSS
//   --swap   the app taking over (0 to 1, eased)
// The names and amounts are the same fictional ones as the launch trailer.

const entries = [
  'Aling Nena — 165',
  'Kuya Ben — 85',
  'Mang Tonyo — 210',
  'Ate Joy — 60',
  'GCash fee?? sukli??',
]

export default function ListaIntro({ overview, tagline }) {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('is-still')
      return
    }
    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
    let frame = 0
    const update = () => {
      frame = 0
      const box = node.getBoundingClientRect()
      const travel = box.height - window.innerHeight
      const p = Math.min(1, Math.max(0, -box.top / travel))
      const swap = Math.min(1, Math.max(0, (p - 0.6) / 0.28))
      node.style.setProperty('--lista', p.toFixed(4))
      node.style.setProperty('--swap', ease(swap).toFixed(4))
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
    <div className="lista-intro" ref={ref} aria-hidden="true">
      <div className="lista-stage shell">
        <div className="lista-lines">
          <p className="lista-line lista-question">
            <span>Still keeping the store’s lista in a notebook?</span>
          </p>
          <p className="lista-line lista-answer">
            <span>{tagline}</span>
          </p>
        </div>
        <div className="lista-object">
          <div className="lista-page">
            <p className="lista-title">LISTA</p>
            <ol>
              {entries.map((entry, index) => (
                <li key={entry} style={{ '--i': index }}>
                  <span className="lista-ink">{entry}</span>
                  <span className="lista-strike" />
                </li>
              ))}
            </ol>
          </div>
          <figure className="desk-window lista-window">
            <span className="desk-bar">
              <i />
              <i />
              <i />
              <b>Tindahan POS · Inventory</b>
            </span>
            <img src={overview} alt="" width="1440" height="900" />
          </figure>
        </div>
      </div>
    </div>
  )
}
