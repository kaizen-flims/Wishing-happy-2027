import React, { useEffect, useState, useRef, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/pinyon-script/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-700.css'
import './style.css'
import { soundscape } from './sound'
import { startWorld } from './scene/world'
import { stops, end, currentBeat } from './story/cues'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
const pref = matchMedia('(prefers-reduced-motion: reduce)')

function SoundMark({ on }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" width="22" height="22">
      <path d="M3.5 11h4l6-5v16l-6-5h-4Z" />
      {on ? <path d="M17 10q4 4 0 8m3-11q7 7 0 14" /> : <path d="m18 11 6 6m0-6-6 6" />}
    </svg>
  )
}
function Story({ data }) {
  const bg = useRef(null),
    world = useRef(null),
    position = useRef(0),
    track = useRef(null)
  const [mark, setMark] = useState(0),
    [finished, finish] = useState(false),
    [mute, setMute] = useState(true)
  const [still, freeze] = useState(pref.matches)
  const steps = useMemo(() => stops(data.memories.length), [data])
  const sound = useMemo(() => soundscape(), [])
  function seek(q, instant = false) {
    const left = ((document.documentElement.scrollHeight - innerHeight) * q) / end
    window.scrollTo({ top: left, behavior: instant || still ? 'instant' : 'smooth' })
  }
  function advance(direction) {
    let idx = currentBeat(steps, position.current) + direction
    if (idx < 0) idx = 0
    seek(steps[idx]?.[0] ?? end)
  }
  useEffect(() => {
    const stage = startWorld(bg.current, data, sound)
    world.current = stage
    function update(p) {
      const v = p * end
      position.current = v
      stage.aim(v)
      track.current.style.transform = 'scaleX(' + p + ')'
      setMark(currentBeat(steps, v))
      finish(v > end - 1.55)
    }
    const scroll = ScrollTrigger.create({
      trigger: document.body,
      start: 0,
      end: 'max',
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    })
    update(scroll.progress || 0)
    function key(e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        advance(e.key === 'ArrowRight' ? 1 : -1)
        e.preventDefault()
      }
    }
    const media = () => freeze(pref.matches)
    pref.addEventListener('change', media)
    window.addEventListener('keydown', key)
    return () => {
      stage.destroy()
      sound.close()
      scroll.kill()
      window.removeEventListener('keydown', key)
      pref.removeEventListener('change', media)
    }
  }, [data, steps, sound])
  function restart() {
    world.current.restart()
    seek(0, true)
  }
  return (
    <main className="scroll-path">
      <section className="screen" aria-label="New Year greeting">
        <div
          className="picture"
          ref={bg}
          aria-hidden="true"
          onClick={(e) => world.current.tap(e.clientX / innerWidth, e.clientY / innerHeight)}
        >
          <canvas className="land" />
          <canvas className="sky" />
          <canvas className="film" />
        </div>
        <header>
          <button className="sender" onClick={restart} aria-label="Replay from the beginning">
            <svg viewBox="0 0 38 36" width="34" height="34" aria-hidden="true">
              <path d="M18 28C-8 9 11 0 17 15C32 -5 39 12 18 28ZM4 30C18 23 29 17 32 7" />
              <path stroke="none" fill="currentColor" d="M6 2 7 6 11 7 7 8 6 12 5 8 1 7 5 6Z" />
            </svg>
            From {data.from}
          </button>
          <div className="tools">
            <button
              className="round"
              aria-label={mute ? 'Play music and effects' : 'Mute music and effects'}
              title={mute ? 'Sound on' : 'Mute'}
              aria-pressed={!mute}
              onClick={() => setMute(!sound.toggle())}
            >
              <SoundMark on={!mute} />
            </button>
            {pref.matches && (
              <button
                className="round"
                aria-label={still ? 'Enable motion' : 'Reduce motion'}
                onClick={() => {
                  world.current.pause(!still)
                  freeze(!still)
                }}
              >
                {still ? '▷' : 'Ⅱ'}
              </button>
            )}
          </div>
        </header>
        <div className="lower">
          {finished ? (
            <button className="again" onClick={restart}>
              Replay
            </button>
          ) : (
            <button
              className="scroll-note"
              aria-label="Scroll down slowly, or tap to continue"
              onClick={() => advance(1)}
            >
              Scroll down slowly
              <svg viewBox="0 0 30 14" width="22" height="11">
                <path d="M4 2L15 10L26 2" />
              </svg>
            </button>
          )}
        </div>
        <div className="track" aria-hidden="true">
          <i ref={track} />
        </div>
        <span className="sr" aria-live="polite">
          {steps[mark]?.[1]}
        </span>
      </section>
      <article className="sr">
        <h1>
          Happy New Year {data.year}, {data.to}
        </h1>
        <h2>{data.salutation}</h2>
        {data.letter.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
        <p>{data.finale}</p>
        <p>— {data.from}</p>
        <h2>Three wishes</h2>
        {data.wishes.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
        <h2>What I promise you</h2>
        {data.promises.map((p, i) => (
          <p key={i}>
            {p.title}. {p.text}
          </p>
        ))}
        <p>{data.toast}</p>
        {data.memories.map((p, i) => (
          <p key={i}>
            {p.alt}. {p.caption}
          </p>
        ))}
      </article>
    </main>
  )
}
const root = createRoot(document.getElementById('root'))
Promise.all([
  fetch('./greeting.json', { cache: 'no-cache' }).then((r) => r.json()),
  Promise.all(
    [
      '500 34px "Cormorant Garamond"',
      '600 32px "Cormorant Garamond"',
      'italic 500 34px "Cormorant Garamond"',
      '400 56px "Pinyon Script"',
      '500 14px "DM Sans"',
    ].map((f) => document.fonts.load(f)),
  ).catch(() => {}),
])
  .then(([data]) => root.render(<Story data={data} />))
  .catch(() =>
    root.render(
      <button className="again" onClick={() => location.reload()}>
        Try again
      </button>,
    ),
  )
