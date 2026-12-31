import React, { useEffect, useRef, useState, useLayoutEffect, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/pinyon-script/latin-400.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import './style.css'
import { startWorld } from './scene/world'
import { makeShade } from './scene/fallback'
import { soundscape } from './sound'

const chapters = ['Opening', 'Letter', 'Promises', 'Photographs', 'Midnight']
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const shapes = {
  heart: (
    <>
      <path d="M4 9c-3-6 7-9 9 1C18 0 25 5 21 11c-3 5-9 9-10 10C8 18 4 14 4 9Z" />
      <path d="M2 18c6-1 12-6 14-9" />
    </>
  ),
  envelope: (
    <>
      <rect x="2" y="4.5" width="20" height="15" rx="2.3" />
      <path d="m3 6 9 7 9-7M3 18l6.4-6.6M21 18l-6.4-6.6" />
      <path stroke="none" fill="currentColor" d="M12 15C4 10 10 7 12 10c2-3 8 0 0 5Z" />
    </>
  ),
  expand: <path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5" />,
  shrink: <path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5" />,
  replay: (
    <>
      <path d="M4 10a8 8 0 1 1 2 8M4 4v6h6" />
    </>
  ),
  next: <path d="m9 6 6 6-6 6" />,
  back: <path d="m15 6-6 6 6 6" />,
  star: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 0C10 10 10 10 0 12c10 2 10 2 12 12 2-10 2-10 12-12C14 10 14 10 12 0Z"
    />
  ),
  photo: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <circle cx="9" cy="9" r="1.5" />
      <path d="m4 17 5-4 3 2 4-5 5 6" />
    </>
  ),
  sparks: (
    <>
      <path d="m12 3 1.8 7L21 12l-7.2 2-1.8 7-2-7-7-2 7-2zM19 2v5m-2.5-2.5h5M4 17v4m-2-2h4" />
    </>
  ),
}
function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  )
}
function Kicker({ children }) {
  return (
    <div className="kicker" data-in="">
      <span />
      <Icon name="star" />
      {children}
      <Icon name="star" />
      <span />
    </div>
  )
}
function Action({ children, icon = 'sparks', onClick }) {
  return (
    <button type="button" className="action" data-in="" onClick={onClick}>
      <Icon name={icon} />
      {children}
    </button>
  )
}

function Intro({ data, next }) {
  return (
    <section className="intro content">
      <Kicker>New Year {data.year}</Kicker>
      <h1>
        <span data-in="">A Night to</span>
        <em data-in="">Remember</em>
      </h1>
      <Action icon="envelope" onClick={next}>
        Open your letter
      </Action>
    </section>
  )
}
function Letter({ data, next }) {
  return (
    <section className="letter content">
      <article className="stationery" data-in="" tabIndex="0">
        <div className="flourish">
          <Icon name="star" />
        </div>
        <h2>Dear {data.to},</h2>
        {data.letter.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <div className="signed">
          With love, <strong>{data.from}</strong>
        </div>
      </article>
      <Action onClick={next}>My promises</Action>
    </section>
  )
}
function Promises({ data, next, world, sound }) {
  const [selected, pick] = useState(-1)
  const [opened, set] = useState([])
  const lamp = useMemo(() => makeShade().toDataURL(), [])
  function release(i) {
    pick(i)
    set((old) => (old.includes(i) ? old : [...old, i]))
    sound.paper()
    world.current.burst(0.27 + i * 0.23, 0.275)
  }
  const pending = data.promises.findIndex((_, i) => !opened.includes(i))
  return (
    <section className="promises content">
      <Kicker>For {data.year}</Kicker>
      <h2 data-in="">My promises to you</h2>
      <div className="lights" data-in="">
        {data.promises.map(({ title }, i) => (
          <button
            key={i}
            className={selected === i ? 'picked' : ''}
            aria-pressed={selected === i}
            aria-label={'Read promise ' + (i + 1) + ', ' + title}
            onClick={() => release(i)}
          >
            <img src={lamp} alt="" draggable="false" />
            <span>{opened.includes(i) ? '✓' : i + 1}</span>
          </button>
        ))}
      </div>
      <div className="wish" aria-live="polite">
        {selected < 0 ? (
          <p className="hint">Tap a lantern to read a promise.</p>
        ) : (
          <div key={selected}>
            <h3>{data.promises[selected].title}</h3>
            <p>{data.promises[selected].text}</p>
          </div>
        )}
      </div>
      <div className="continue">
        {selected >= 0 &&
          (pending < 0 ? (
            <Action icon="photo" onClick={next}>
              Our memories
            </Action>
          ) : (
            <button className="text-link" onClick={() => release(pending)}>
              Next promise
            </button>
          ))}
      </div>
    </section>
  )
}
function Photo({ photo, index }) {
  const [failed, fail] = useState(false)
  if (photo.image && !failed)
    return (
      <img
        className="photo"
        src={photo.image}
        alt={photo.alt}
        onError={() => fail(true)}
        draggable="false"
      />
    )
  return (
    <div className="photo grey">
      <Icon name="photo" />
      Photo {String(index + 1).padStart(2, '0')}
    </div>
  )
}
function Memories({ data, next, sound }) {
  const [active, set] = useState(0),
    pos = useRef(null),
    swiped = useRef(false)
  const n = data.memories.length
  const deck = useRef(null)
  function move(delta) {
    sound.paper()
    if (!reduced()) {
      // Animate a temporary print out of the pile, leaving the next one visible.
      const top = deck.current.querySelector('figure')
      const print = top.cloneNode(true)
      print.setAttribute('aria-hidden', 'true')
      const area = deck.current.parentElement
      area.appendChild(print)
      gsap.set(print, {
        width: top.offsetWidth,
        height: top.offsetHeight,
        left: deck.current.offsetLeft,
        top: deck.current.offsetTop,
        rotation: -3,
      })
      gsap.to(print, {
        xPercent: -delta * 85,
        yPercent: 9,
        rotation: -delta * 19,
        opacity: 0,
        duration: 0.47,
        ease: 'power2.out',
        onComplete: () => print.remove(),
      })
    }
    set((i) => (i + n + delta) % n)
  }
  return (
    <section className="memories content">
      <Kicker>Our memories</Kicker>
      <h2 data-in="">More of us, please</h2>
      <div className="carousel" data-in="">
        <button className="round" aria-label="Previous photo" onClick={() => move(-1)}>
          <Icon name="back" />
        </button>
        <div
          ref={deck}
          className="deck"
          onPointerDown={(e) => {
            pos.current = e.clientX
            swiped.current = false
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerUp={(e) => {
            if (pos.current === null) return
            const diff = e.clientX - pos.current
            pos.current = null
            if (Math.abs(diff) > 30) {
              move(diff < 0 ? 1 : -1)
              swiped.current = true
            }
          }}
          onPointerCancel={() => (pos.current = null)}
          onClick={() => {
            if (!swiped.current) move(1)
            swiped.current = false
          }}
        >
          {Array.from({ length: Math.min(n, 3) }, (_, i) => {
            const j = (active + i) % n,
              photo = data.memories[j]
            return (
              <figure key={j} aria-hidden={i !== 0} style={{ '--layer': i, zIndex: 3 - i }}>
                <Photo photo={photo} index={j} />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            )
          })}
        </div>
        <button className="round" aria-label="Next photo" onClick={() => move(1)}>
          <Icon name="next" />
        </button>
      </div>
      <span className="count" aria-live="polite">
        {active + 1} / {n}
      </span>
      <Action onClick={next}>Light up the sky</Action>
    </section>
  )
}
function Midnight({ data, next }) {
  return (
    <section className="midnight content">
      <Kicker>For {data.to}</Kicker>
      <h2>
        <span data-in="">Happy New Year</span>
        <em data-in="">{data.year}</em>
      </h2>
      <p data-in="">{data.finale}</p>
      <div className="signature" data-in="">
        {data.from}
        <Icon name="heart" />
      </div>
      {!reduced() && (
        <div data-in="" className="hint">
          Tap the sky for fireworks
        </div>
      )}
      <button className="replay" onClick={next} data-in="">
        <Icon name="replay" />
        Play again
      </button>
    </section>
  )
}

const screens = [Intro, Letter, Promises, Memories, Midnight]
function Greeting({ data }) {
  const [chapter, setChapter] = useState(0),
    [audio, setAudio] = useState(false),
    [full, setFull] = useState(false)
  const bg = useRef(null),
    world = useRef(null),
    stage = useRef(null),
    changed = useRef(false)
  const sound = useMemo(soundscape, [])
  useEffect(() => {
    document.title = 'A Night to Remember · ' + data.year
    world.current = startWorld(bg.current, sound.boom)
    const fullscreen = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', fullscreen)
    return () => {
      document.removeEventListener('fullscreenchange', fullscreen)
      world.current.dispose()
      sound.close()
    }
  }, [])
  function go(i) {
    if (i === chapter || i < 0 || i >= screens.length) return
    sound.paper()
    changed.current = true
    setChapter(i)
    world.current.chapter(i)
  }
  useLayoutEffect(() => {
    if (changed.current) stage.current.focus({ preventScroll: true })
    if (reduced()) return
    const ctx = gsap.context(() => {
      if (chapter === 1) {
        gsap.from('.stationery', {
          transformPerspective: 950,
          rotationX: -51,
          scale: 0.6,
          y: 165,
          rotation: 5,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        })
        gsap.from('.stationery > *', { opacity: 0, y: 8, duration: 0.58, stagger: 0.065, delay: 0.2 })
        gsap.from('.action', {
          opacity: 0,
          y: 14,
          duration: 0.55,
          delay: 0.6,
          clearProps: 'opacity,transform',
        })
      } else {
        gsap.from('[data-in]', {
          opacity: 0,
          y: chapter ? 18 : 10,
          duration: chapter ? 0.72 : 0.97,
          ease: 'power3.out',
          stagger: 0.087,
          clearProps: 'opacity,transform',
        })
        if (chapter === 2)
          gsap.from('.lights button', {
            y: 70,
            opacity: 0,
            stagger: 0.12,
            duration: 0.92,
            clearProps: 'opacity,transform',
            ease: 'power3.out',
          })
        if (chapter === 3)
          gsap.from('.deck', {
            rotation: 12,
            scale: 0.75,
            duration: 1,
            ease: 'power3.out',
            clearProps: 'transform',
          })
      }
    }, stage)
    return () => ctx.revert()
  }, [chapter])
  useEffect(() => {
    function keys(e) {
      if (e.altKey || e.metaKey || e.ctrlKey) return
      if (e.key === 'ArrowRight') go(chapter + 1)
      if (e.key === 'ArrowLeft') go(chapter - 1)
      if (e.key === 'Home') go(0)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [chapter])
  const Screen = screens[chapter]
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setFull(Boolean(document.fullscreenElement))
    }
  }
  return (
    <div
      className={'experience scene-' + chapter}
      onClick={(e) => {
        if (chapter === 4 && !e.target.closest('button') && e.clientY < innerHeight * 0.77)
          world.current.burst(e.clientX / innerWidth, e.clientY / innerHeight)
      }}
    >
      <div ref={bg} aria-hidden="true" className="world">
        <canvas className="land" />
        <canvas className="water" />
        <canvas className="sky" />
      </div>
      <div className="dimmer" />
      <header>
        <button className="sender" aria-label="Back to the opening" onClick={() => go(0)}>
          <Icon name="heart" />
          From {data.from}
        </button>
        <div className="tools">
          {typeof AudioContext !== 'undefined' && (
            <button
              className={'round audio' + (audio ? ' playing' : '')}
              aria-label={audio ? 'Mute sound' : 'Enable sound'}
              aria-pressed={audio}
              title={audio ? 'Mute sound' : 'Enable sound'}
              onClick={() => setAudio(sound.toggle())}
            >
              {[6, 13, 20, 10, 16, 7].map((n, i) => (
                <i style={{ height: n, animationDelay: -i * 0.18 + 's' }} key={n} />
              ))}
            </button>
          )}
          {document.fullscreenEnabled && (
            <button
              className="round"
              title={full ? 'Exit fullscreen' : 'Enter fullscreen'}
              aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
              onClick={toggleFull}
            >
              <Icon name={full ? 'shrink' : 'expand'} />
            </button>
          )}
        </div>
      </header>
      <main ref={stage} tabIndex="-1" aria-label={chapters[chapter]} key={chapter}>
        <Screen data={data} next={() => go((chapter + 1) % screens.length)} world={world} sound={sound} />
      </main>
      <nav aria-label="Chapters">
        {chapters.map((label, i) => (
          <button
            key={label}
            aria-current={chapter === i ? 'step' : undefined}
            aria-label={label}
            title={label}
            onClick={() => go(i)}
          >
            <Icon name="star" />
          </button>
        ))}
      </nav>
    </div>
  )
}

const root = createRoot(document.getElementById('root'))
fetch('./greeting.json', { cache: 'no-cache' })
  .then((r) => r.json())
  .then((data) => root.render(<Greeting data={data} />))
  .catch(() =>
    root.render(
      <div className="retry">
        <p>The letter couldn’t open.</p>
        <button className="action" onClick={() => location.reload()}>
          Try again
        </button>
      </div>,
    ),
  )
