import { Fragment, useEffect, useRef, useState } from 'react'
import { projects } from '../data/portfolio'
import BlinkIntro from './BlinkIntro'
import Icon from './Icon'
import ListaIntro from './ListaIntro'
import RideIntro from './RideIntro'
import WarpBackground from './WarpBackground'

const rideout = projects.find((project) => project.id === 'rideout')
const slashhero = projects.find((project) => project.id === 'slashhero')
const tindahan = projects.find((project) => project.id === 'tindahan')
const sentry = projects.find((project) => project.id === 'sentrydrive')
const [fatigueVideo, sentryVideo] = sentry.media.videos

// Words that rise one after another out of their own masks.
function RisingWords({ text, accent = [], delay = 0, step = 70 }) {
  return text.split(' ').map((word, index) => {
    const clean = word.replace(/[.,]/g, '')
    return (
      <Fragment key={index}>
        <span className="rise" aria-hidden="true">
          <span
            className={accent.includes(clean) ? 'rise-accent' : undefined}
            style={{ animationDelay: `${delay + index * step}ms` }}
          >
            {word}
          </span>
        </span>{' '}
      </Fragment>
    )
  })
}

// Words that light up one by one as the line crosses the screen.
function LitWords({ text, accent = [] }) {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const spans = [...node.querySelectorAll('.lit-word')]
    let lit = -1
    const onScrub = (event) => {
      const next = Math.round(Math.min(1, event.detail / 0.7) * spans.length)
      if (next === lit) return
      lit = next
      spans.forEach((span, i) => span.classList.toggle('is-lit', i < next))
    }
    node.addEventListener('scrub', onScrub)
    return () => node.removeEventListener('scrub', onScrub)
  }, [])
  return (
    <span ref={ref} data-scrub className="lit-line">
      {text.split(' ').map((word, index) => (
        <span
          key={index}
          className={`lit-word${accent.includes(word) ? ' lit-accent' : ''}`}
        >
          {word}{' '}
        </span>
      ))}
    </span>
  )
}

// A muted, looping trailer that plays only while it is on screen,
// with a pause button (it runs longer than five seconds).
function LoopVideo({ src, poster, label, className }) {
  const video = useRef(null)
  const [paused, setPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const node = video.current
    if (!node) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !paused) node.play().catch(() => {})
      else node.pause()
    })
    io.observe(node)
    return () => io.disconnect()
  }, [paused])
  const toggle = () => {
    const node = video.current
    if (!node) return
    if (paused) node.play().catch(() => {})
    else node.pause()
    setPaused(!paused)
  }
  return (
    <div className={`loop-video ${className || ''}`}>
      <video
        ref={video}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
      />
      <button
        className="loop-toggle"
        onClick={toggle}
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
      >
        <Icon name={paused ? 'play' : 'pause'} size={14} />
      </button>
    </div>
  )
}

// Sparks thrown off the cut at impact: where on the line (x, in %), and how
// far each flies (dx, dy in px). Fixed values, so every visit looks the same.
const sparks = [
  [8, -60, -120],
  [14, 40, 150],
  [22, -90, -70],
  [31, 70, 110],
  [38, -30, -170],
  [46, 110, 60],
  [53, -120, -40],
  [58, 30, 190],
  [64, -70, -140],
  [71, 130, 90],
  [78, -40, -110],
  [84, 90, 160],
  [90, -110, -80],
  [95, 60, 120],
].map(([x, dx, dy]) => ({
  x,
  dx,
  dy,
  angle: (Math.atan2(dy, dx) * 180) / Math.PI,
}))

// Slash Hero's entrance. Crossing the top of the section strikes the blade
// across the screen in one fast hit (timed, not scrubbed: a slash is quick).
// Impact flashes the screen, shakes it, throws sparks and buzzes a phone.
// Then the scroll pulls the two halves apart and Slash Hero punches through.
function SlashIntro() {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('is-still')
      return
    }
    const ease = (k) => 1 - Math.pow(1 - k, 3)
    const back = (k) => {
      const c = 1.9
      return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2)
    }
    const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)))
    let frame = 0
    let struck = false
    let impact = 0
    const strike = () => {
      struck = true
      node.classList.add('is-struck')
      impact = window.setTimeout(() => {
        node.classList.remove('is-impact')
        void node.offsetWidth // restart the impact animations
        node.classList.add('is-impact')
        try {
          navigator.vibrate?.([30, 40, 70])
        } catch {
          // Vibration is a bonus; some browsers refuse it.
        }
      }, 210)
    }
    const sheathe = () => {
      struck = false
      window.clearTimeout(impact)
      node.classList.remove('is-struck', 'is-impact')
    }
    const update = () => {
      frame = 0
      const box = node.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, -box.top / (box.height - vh)))
      // The halves fade in over the last quarter screen before the stage pins,
      // so they take over from the moving RideOut ground without a seam.
      const cover = Math.min(1, Math.max(0, 1 - box.top / (vh * 0.25)))
      if (p > 0.04 && !struck) strike()
      else if (p < 0.015 && struck) sheathe()
      const open = ease(seg(p, 0.1, 0.5))
      const reveal = seg(p, 0.2, 0.62)
      node.style.setProperty('--cover', cover.toFixed(4))
      node.style.setProperty('--open', open.toFixed(4))
      node.style.setProperty('--rim', Math.sin(Math.PI * open).toFixed(4))
      node.style.setProperty('--emerge', ease(reveal).toFixed(4))
      node.style.setProperty('--pop', back(reveal).toFixed(4))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(impact)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return (
    <div className="slash-intro" ref={ref}>
      <div className="slash-stage">
        <div className="slash-emerge">
          <img
            src={slashhero.media.logo}
            alt="Slash Hero"
            width="360"
            height="314"
          />
          <p className="mono">{slashhero.tagline.toUpperCase()}</p>
        </div>
        <div className="slash-shaker" aria-hidden="true">
          <div className="slash-rim slash-rim-top">
            <div className="slash-half slash-half-top" />
          </div>
          <div className="slash-rim slash-rim-bottom">
            <div className="slash-half slash-half-bottom" />
          </div>
          <div className="slash-cut">
            <span />
          </div>
          <span className="slash-tip" />
          {sparks.map((spark, index) => (
            <span
              key={index}
              className="slash-spark"
              style={{
                '--x': `${spark.x}%`,
                '--dx': `${spark.dx}px`,
                '--dy': `${spark.dy}px`,
                '--angle': `${spark.angle}deg`,
                '--delay': `${(index % 4) * 25}ms`,
              }}
            />
          ))}
        </div>
        <div className="slash-flash" aria-hidden="true" />
      </div>
    </div>
  )
}

export default function Story() {
  const story = useRef(null)
  return (
    <div className="story" ref={story}>
      <WarpBackground storyRef={story} />

      <section
        id="home"
        className="story-hero"
        data-scene="hero"
        aria-label="Introduction"
      >
        <div className="shell story-hero-inner">
          <h1 aria-label="From idea to a working system, that is what I do.">
            <RisingWords
              text="From idea to a working system, that is what I do."
              accent={['working', 'system']}
            />
          </h1>
          <p className="story-signature">
            <span className="signature-line" aria-hidden="true" />
            <span className="signature-name">Kenny Dael Asan</span>
          </p>
        </div>
        <a className="scroll-cue" href="#idea">
          <span className="scroll-cue-label">Scroll to see how</span>
          <span className="scroll-cue-track" aria-hidden="true">
            <span />
          </span>
        </a>
      </section>

      <section
        id="idea"
        className="story-bridge"
        data-scene="bridge"
        aria-labelledby="bridge-title"
      >
        <div className="shell">
          <h2 id="bridge-title">
            <LitWords
              text="An example of an idea to a working system."
              accent={['working', 'system.']}
            />
          </h2>
        </div>
      </section>

      <section
        id="rideout"
        className="story-project story-rideout"
        data-scene="rideout"
        aria-labelledby="rideout-title"
      >
        <RideIntro tagline={rideout.tagline} />
        <div className="shell story-project-grid">
          <div className="story-copy">
            <p className="story-kicker mono" data-reveal>
              01 / MOBILE APP · ON GOOGLE PLAY
            </p>
            <div className="story-name" data-reveal>
              <img
                src="/media/rideout-logo.webp"
                alt=""
                width="64"
                height="64"
              />
              <h2 id="rideout-title">{rideout.name}</h2>
            </div>
            <div className="story-steps">
              <div data-reveal style={{ '--reveal-delay': '80ms' }}>
                <p className="story-step mono">THE IDEA</p>
                <p className="story-lead">
                  I ran into a problem while riding with my friends.
                </p>
              </div>
              <div data-reveal style={{ '--reveal-delay': '160ms' }}>
                <p className="story-step mono">THE WORKING SYSTEM</p>
                <p>
                  So I built the solution: an Android app that keeps a group of
                  riders connected, on one synchronized route, tracked in real
                  time.
                </p>
              </div>
            </div>
            <ul className="story-stack" data-reveal aria-label="Built with">
              {rideout.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="story-actions" data-reveal>
              <a
                className="button story-button"
                href={rideout.links[0].url}
                target="_blank"
                rel="noreferrer"
              >
                Get RideOut on Google Play <Icon size={16} />
              </a>
              <a
                className="story-link"
                href={rideout.links[1].url}
                target="_blank"
                rel="noreferrer"
              >
                Visit the website <Icon size={14} />
              </a>
            </div>
          </div>
          <div className="story-phones" data-scrub>
            <figure className="story-phone phone-centre">
              <LoopVideo
                src={rideout.media.video}
                poster={rideout.media.poster}
                label="RideOut launch trailer"
              />
            </figure>
          </div>
        </div>
      </section>

      <section
        id="slashhero"
        className="story-project story-slashhero"
        data-scene="slashhero"
        data-blend-start="0"
        data-blend-end="-0.35"
        aria-labelledby="slashhero-title"
      >
        <SlashIntro />
        <div className="shell">
          <div className="story-slash-head">
            <div className="story-copy">
              <p className="story-kicker mono" data-reveal>
                02 / MOBILE GAME · AVAILABLE ON GOOGLE PLAY
              </p>
              <div className="story-name" data-reveal>
                <h2 id="slashhero-title">{slashhero.name}</h2>
              </div>
            </div>
            <div className="story-steps story-steps-row">
              <div data-reveal style={{ '--reveal-delay': '80ms' }}>
                <p className="story-step mono">THE IDEA</p>
                <p className="story-lead">
                  A different approach to the shoot ’em up.
                </p>
              </div>
              <div data-reveal style={{ '--reveal-delay': '160ms' }}>
                <p className="story-step mono">THE WORKING SYSTEM</p>
                <p>
                  So I built this game: every swipe becomes a sword slash. Hold
                  the castle wall against monster hordes across five areas, with
                  a boss at the end of each.
                </p>
              </div>
            </div>
          </div>
          <div className="story-slash-media" data-scrub>
            <div className="slash-trailer">
              <LoopVideo
                src={slashhero.media.video}
                poster={slashhero.media.poster}
                label="Slash Hero launch trailer"
              />
            </div>
            <img
              className="slash-shot shot-one"
              src={slashhero.media.combat}
              alt="Slash Hero gameplay: a sword slash cutting through a row of goblins"
              width="480"
              height="853"
              loading="lazy"
            />
            <img
              className="slash-shot shot-two"
              src={slashhero.media.boss}
              alt="Slash Hero boss fight against the Undead King in the graveyard area"
              width="480"
              height="853"
              loading="lazy"
            />
          </div>
          <ul className="story-stack" data-reveal aria-label="Built with">
            {slashhero.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="story-actions" data-reveal>
            <a
              className="button story-button"
              href={slashhero.links[0].url}
              target="_blank"
              rel="noreferrer"
            >
              Get Slash Hero on Google Play <Icon size={16} />
            </a>
          </div>
        </div>
      </section>

      <section
        id="tindahan"
        className="story-project story-tindahan"
        data-scene="tindahan"
        aria-labelledby="tindahan-title"
      >
        <ListaIntro
          overview={tindahan.media.overview}
          tagline={tindahan.tagline}
        />
        <div className="shell story-project-grid">
          <div className="story-copy">
            <p className="story-kicker mono" data-reveal>
              03 / DESKTOP APP · FREE &amp; OPEN SOURCE
            </p>
            <div className="story-name" data-reveal>
              <h2 id="tindahan-title">{tindahan.name}</h2>
            </div>
            <div className="story-steps">
              <div data-reveal style={{ '--reveal-delay': '80ms' }}>
                <p className="story-step mono">THE IDEA</p>
                <p className="story-lead">
                  Sari-sari stores still run on a paper notebook.
                </p>
              </div>
              <div data-reveal style={{ '--reveal-delay': '160ms' }}>
                <p className="story-step mono">THE WORKING SYSTEM</p>
                <p>
                  So I built a point of sale for the counter: barcode checkout
                  that works out the change, stock that warns before it runs
                  out, customer debts on record, and e-wallet cash-in fees that
                  compute themselves.
                </p>
              </div>
            </div>
            <ul className="story-stack" data-reveal aria-label="Built with">
              {tindahan.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="story-actions" data-reveal>
              <a
                className="button story-button"
                href={tindahan.links[0].url}
                target="_blank"
                rel="noreferrer"
              >
                View the code on GitHub <Icon size={16} />
              </a>
            </div>
          </div>
          <div className="story-desk" data-scrub>
            <div className="desk-trailer">
              {/* Starts at the reveal: the notebook hook was just scrolled through. */}
              <LoopVideo
                src={`${tindahan.media.video}#t=5`}
                poster={tindahan.media.poster}
                label={tindahan.media.videoLabel}
              />
            </div>
          </div>
        </div>
      </section>

      <section
        id="sentrydrive"
        className="story-project story-sentry"
        data-scene="sentrydrive"
        aria-labelledby="sentrydrive-title"
      >
        <BlinkIntro
          alert={sentry.media.alert}
          fleet={sentry.media.fleet}
          tagline={sentry.tagline}
        />
        <div className="shell">
          <div className="story-slash-head">
            <div className="story-copy">
              <p className="story-kicker mono" data-reveal>
                04 / THESIS · ANDROID APP + FLEET WEB
              </p>
              <div className="story-name" data-reveal>
                <h2 id="sentrydrive-title">{sentry.name}</h2>
              </div>
            </div>
            <div className="story-steps story-steps-row">
              <div data-reveal style={{ '--reveal-delay': '80ms' }}>
                <p className="story-step mono">THE IDEA</p>
                <p className="story-lead">
                  A drowsy driver is the last to notice, and the fleet never
                  finds out.
                </p>
              </div>
              <div data-reveal style={{ '--reveal-delay': '160ms' }}>
                <p className="story-step mono">THE WORKING SYSTEM</p>
                <p>
                  So our thesis team built both halves: FatigueSense warns the
                  driver in the vehicle, and SentryDrive, the web extension I
                  built, brings every driver’s alerts to one dispatch screen.
                </p>
              </div>
            </div>
          </div>
          <div className="sentry-beats">
            <div className="sentry-beat">
              <div className="sentry-beat-copy" data-reveal>
                <p className="story-step mono">IN THE VEHICLE · FATIGUESENSE</p>
                <h3>A small camera, the driver’s phone, and an alarm.</h3>
                <p>
                  An ESP32 camera feeds the Android app over local Wi-Fi. The
                  app tracks eye closure and yawns, then warns on screen and
                  sets off a buzzer and LED when fatigue sets in.
                </p>
                <p className="sentry-credit">
                  Built by my thesis teammates in Kotlin. I led the technical
                  planning.
                </p>
              </div>
              <div className="sentry-screen" data-scrub>
                <LoopVideo
                  src={fatigueVideo.src}
                  poster={fatigueVideo.poster}
                  label={fatigueVideo.label}
                />
              </div>
            </div>
            <div className="sentry-beat sentry-beat-flip">
              <div className="sentry-beat-copy" data-reveal>
                <p className="story-step mono">ACROSS THE FLEET · SENTRYDRIVE</p>
                <h3>Every phone, one dispatch screen.</h3>
                <p>
                  Each driver’s app reports to SentryDrive. Dispatchers watch
                  the live fleet, acknowledge alerts, look back through
                  detection history and export it, invite drivers, assign
                  vehicles, and give staff their roles.
                </p>
                <p className="sentry-credit">
                  Built by me, solo, in React and Firebase.
                </p>
              </div>
              <div className="sentry-screen" data-scrub>
                <LoopVideo
                  src={sentryVideo.src}
                  poster={sentryVideo.poster}
                  label={sentryVideo.label}
                />
              </div>
            </div>
          </div>
          <ul className="story-stack" data-reveal aria-label="Built with">
            {sentry.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
