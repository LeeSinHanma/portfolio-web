export default function ProjectVisual({ project }) {
  if (project.id === 'rideout')
    return (
      <div className="project-visual rideout-visual">
        <div className="rideout-grid" aria-hidden="true" />
        <div className="rideout-visual-brand">
          <img src="/media/rideout-logo.webp" width="42" height="42" alt="" />
          <span>
            RideOut<span>EVERY RIDE, TOGETHER.</span>
          </span>
        </div>
        <span className="rideout-route route-one" aria-hidden="true" />
        <span className="rideout-route route-two" aria-hidden="true" />
        <div className="phone phone-back">
          <img
            src={project.media.summary}
            alt="RideOut ride summary showing ride duration and route details"
            width="480"
            height="1026"
            loading="lazy"
          />
        </div>
        <div className="phone phone-front">
          <img
            src={project.media.map}
            alt="RideOut real-time group navigation and rider locations on a map"
            width="480"
            height="1026"
            loading="lazy"
          />
        </div>
        <div className="rideout-note">
          <span className="live-dot" /> REAL APP. REAL ADVENTURES.
        </div>
        <img
          className="rideout-mascot"
          src="/media/rideout-mascot.webp"
          width="100"
          height="100"
          alt="RideOut helmet-wearing mascot"
          loading="lazy"
        />
        <span className="visual-corner mono">FLUTTER / ANDROID</span>
      </div>
    )
  if (project.id === 'slashhero')
    return (
      <div className="project-visual slashhero-visual">
        <span className="slashhero-streak streak-one" aria-hidden="true" />
        <span className="slashhero-streak streak-two" aria-hidden="true" />
        <img
          className="slashhero-logo"
          src={project.media.logo}
          width="360"
          height="314"
          alt="Slash Hero"
          loading="lazy"
        />
        <div className="phone phone-back">
          <img
            src={project.media.boss}
            alt="Slash Hero boss fight against the Undead King in the graveyard area"
            width="480"
            height="853"
            loading="lazy"
          />
        </div>
        <div className="phone phone-front">
          <img
            src={project.media.combat}
            alt="Slash Hero gameplay: a sword slash cutting through a row of goblins"
            width="480"
            height="853"
            loading="lazy"
          />
        </div>
        <div className="rideout-note slashhero-note">
          <span className="live-dot" /> SWIPE. SLASH. HOLD THE WALL.
        </div>
        <span className="visual-corner mono">GODOT / ANDROID</span>
      </div>
    )
  if (project.id === 'tindahan')
    return (
      <div className="project-visual tindahan-visual">
        <span className="tindahan-wordmark">Tindahan</span>
        <figure className="desk-window desk-back">
          <span className="desk-bar" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <img
            src={project.media.inventory}
            alt="Tindahan System inventory: products with barcodes, prices and stock, low-stock rows highlighted"
            width="1440"
            height="900"
            loading="lazy"
          />
        </figure>
        <figure className="desk-window desk-front">
          <span className="desk-bar" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <img
            src={project.media.checkout}
            alt="Tindahan System point of sale after a sale: paid PHP 100.00, change PHP 30.00"
            width="1440"
            height="900"
            loading="lazy"
          />
        </figure>
        <span className="visual-corner mono">PYTHON / TKINTER</span>
      </div>
    )
  if (project.id === 'sentrydrive')
    return (
      <div className="project-visual sentry-visual">
        <span className="sentry-wordmark">
          SentryDrive<span className="mono">WITH FATIGUESENSE</span>
        </span>
        <figure className="desk-window sentry-fleet-window">
          <span className="desk-bar" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <img
            src={project.media.fleet}
            alt="SentryDrive live fleet: Van 03 flagged drowsy, with an Acknowledge alert button"
            width="1240"
            height="812"
            loading="lazy"
          />
        </figure>
        <figure className="sentry-alert-panel">
          <img
            src={project.media.alert}
            alt="FatigueSense on the driver's phone: Drowsiness detected, status Alert, driver's face censored"
            width="816"
            height="818"
            loading="lazy"
          />
        </figure>
        <div className="rideout-note sentry-note">
          <span className="live-dot" /> ONE DRIVER’S PHONE. THE WHOLE FLEET.
        </div>
        <span className="visual-corner mono">KOTLIN → REACT</span>
      </div>
    )
  const points = [
    [228, 236],
    [187, 207],
    [160, 177],
    [139, 152],
    [123, 133],
    [205, 164],
    [192, 123],
    [185, 88],
    [180, 58],
    [236, 151],
    [233, 103],
    [230, 66],
    [228, 36],
    [268, 157],
    [274, 112],
    [280, 80],
    [286, 53],
    [295, 177],
    [314, 147],
    [331, 126],
    [344, 108],
  ]
  return (
    <div className="project-visual signify-visual">
      <span className="visual-label mono">SIGNIFY / LANDMARK STUDY</span>
      <svg
        className="hand-study"
        viewBox="0 0 470 280"
        fill="none"
        role="img"
        aria-label="Conceptual illustration of hand landmarks used for sign-language recognition"
      >
        <circle cx="235" cy="140" r="115" stroke="#b6b3d3" opacity=".1" />
        <circle
          cx="235"
          cy="140"
          r="85"
          stroke="#b6b3d3"
          opacity=".12"
          strokeDasharray="2 7"
        />
        {[
          [0, 1, 2, 3, 4],
          [0, 5, 6, 7, 8],
          [5, 9, 10, 11, 12],
          [9, 13, 14, 15, 16],
          [13, 17, 18, 19, 20],
          [0, 17],
          [5, 17],
        ].map((indices, i) => (
          <polyline
            key={i}
            points={indices.map((n) => points[n].join(',')).join(' ')}
            stroke="#c7c2e5"
            strokeWidth="1.4"
          />
        ))}
        {points.map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={i === 0 ? 5 : 3}
            fill={i === 0 ? '#d9edaa' : '#c7c2e5'}
          />
        ))}
        <path
          d="M120 78V48h30m170 0h30v30m0 140v30h-30m-170 0h-30v-30"
          stroke="#b6b3d3"
          opacity=".35"
        />
        <path d="M75 140h30m260 0h30" stroke="#b6b3d3" opacity=".35" />
      </svg>
      <div className="visual-flow mono">
        <span>GESTURE</span>
        <span>→</span>
        <span>FEATURES</span>
        <span>→</span>
        <span>LETTER</span>
      </div>
      <span className="illustration-label">Conceptual system illustration</span>
    </div>
  )
}
