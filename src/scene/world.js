import { fallback } from './fallback.js'
import { clamp } from './math.js'
import { panorama } from '../story/atmosphere.js'
import { drawFilm } from '../story/film.js'
import { burstAt, revealStops, sceneTime, end } from '../story/cues.js'
import { palette } from '../story/fireworks.js'

export function startWorld(host, data, sound) {
  const land = host.querySelector('.land'),
    film = host.querySelector('.film')
  const bg = land.getContext('2d', { alpha: false }),
    front = film.getContext('2d')
  let sky = host.querySelector('.sky'),
    engine = fallback(sky)
  const settle = revealStops(data.memories.length)
  const images = data.memories.map(({ image }) => {
    if (!image) return null
    const img = new Image()
    img.onload = () => {
      if (active && paused) draw()
    }
    img.src = image
    return img
  })
  const pointer = { x: 0, y: 0 },
    wind = { x: 0, y: 0 }
  let active = true,
    frame,
    quality = 1,
    slow = 0,
    drawBG,
    clock = 0,
    last = 0,
    paused = false,
    lastBG = -1
  let value = 0,
    goal = 0,
    input = 0,
    idle = 0,
    serial = 0,
    fx = [],
    foil = []
  function resize() {
    const width = host.clientWidth,
      height = host.clientHeight
    if (!width || !height) return
    // Retain a full CSS pixel for the letter even when the lighting layer
    // needs to run at a lower resolution.
    const ideal = Math.min(devicePixelRatio, 2.4, Math.sqrt(2000000 / (width * height)))
    const ratio = Math.min(ideal, Math.max(1, ideal * Math.sqrt(quality)))
    const W = Math.round(width * ratio),
      H = Math.round(height * ratio)
    const factor = Math.min(1, Math.sqrt(1000000 / (W * H)))
    const lowWidth = Math.round(W * factor * quality),
      lowHeight = Math.round(H * factor * quality)
    if (film.width !== W || film.height !== H || !drawBG) {
      film.width = W
      film.height = H
    }
    if (land.width !== lowWidth || land.height !== lowHeight || !drawBG) {
      land.width = lowWidth
      land.height = lowHeight
      drawBG = panorama(land.width, land.height)
    }
    if (sky.width !== lowWidth || sky.height !== lowHeight) engine.size(lowWidth, lowHeight)
    lastBG = -1
    draw()
  }
  function burst(x, y, shape = 'willow', accent = false) {
    const col = palette[serial++ % palette.length]
    fx.push({ x, y, shape, col, seed: serial, at: clock })
    if (fx.length > 6) fx.shift()
    if (accent) engine.shoot?.(x, y, col, 0.11, clock)
    sound.boom()
  }
  function show(q) {
    const prev = sceneTime(value),
      next = sceneTime(q)
    for (const point of burstAt) {
      if (!paused && prev < point && next >= point && next - point < 3) {
        const love = point === 8.85 || point === 53.64 || point === 36.51
        const x = point === 18.43 ? 0.21 : point === 23.53 ? 0.79 : 0.5
        burst(x, point === 36.51 ? 0.29 : 0.205, love ? 'heart' : 'willow', !love)
        if (point === 26.14 || point === 57.73) {
          foil.push({ at: clock, y: 510, rain: point > 50 })
          if (foil.length > 2) foil.shift()
        }
      }
    }
    if (
      !paused &&
      q - value < 4 &&
      ((value < 9.4 && q >= 9.4) || (value < 16.04 && q >= 16.04) || (prev < 39.48 && next >= 39.48))
    )
      sound.paper()
    value = q
  }
  function draw() {
    for (const axis of ['x', 'y']) wind[axis] += (pointer[axis] - wind[axis]) * 0.09
    if (
      lastBG < 0 ||
      clock - lastBG >= (quality < 0.79 ? 0.05 : 0.031) ||
      Math.abs(value - goal) > 0.005 ||
      paused
    ) {
      drawBG(bg, clock, sceneTime(value))
      engine.draw(clock, wind, 0, sceneTime(value))
      lastBG = clock
    }
    drawFilm(front, film, value, clock, data, images, fx, foil)
  }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (document.hidden || !active) return
    const ms = now - last
    if (ms < (quality < 0.79 ? 30 : 15)) return
    const dt = Math.min(0.45, ms * 0.001)
    last = now
    idle += dt
    if (idle > 0.24) goal = settle(input)
    const moving = Math.abs(goal - value) > 0.0002
    if (paused && !moving) return
    if (!paused) clock += dt
    if (moving) {
      const speed = goal > input + 0.001 ? 4.4 : 9
      const q = paused || ms > 300 ? goal : value + (goal - value) * (1 - Math.exp(-dt * speed))
      show(Math.abs(q - goal) < 0.004 ? goal : q)
    }
    fx = fx.filter((e) => clock - e.at < 3.3)
    foil = foil.filter((e) => clock - e.at < 6)
    if (ms > 50) slow++
    else slow = Math.max(0, slow - 1)
    if (slow > 12 && quality > 0.68) {
      quality *= 0.8
      slow = 0
      resize()
      return
    }
    draw()
  }
  function handlePointer(e) {
    if (e.pointerType === 'touch' || paused) return
    pointer.x = e.clientX / innerWidth - 0.5
    pointer.y = e.clientY / innerHeight - 0.5
  }
  function restoreCanvas() {
    if (!active) return
    const cv = document.createElement('canvas')
    cv.className = 'sky'
    sky.replaceWith(cv)
    engine.dispose()
    sky = cv
    engine = fallback(sky)
    resize()
  }
  async function upgrade() {
    const view = document.createElement('canvas')
    const ctx = view.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
    if (!ctx) return
    try {
      const { startGPU } = await import('./gpu.js')
      if (!active) return
      const model = startGPU(view, ctx)
      model.size(sky.width, sky.height)
      model.draw(clock, wind, 0, sceneTime(value))
      view.className = 'sky webgl'
      view.addEventListener('webglcontextlost', restoreCanvas, { once: true })
      engine.dispose()
      engine = model
      sky.replaceWith(view)
      sky = view
    } catch (err) {
      console.warn('Keeping canvas mode', err)
    }
  }
  const prefers = matchMedia('(prefers-reduced-motion: reduce)')
  function motion() {
    paused = prefers.matches
    if (paused) clock = 3.5
    lastBG = -1
    draw()
  }
  function visibility() {
    last = performance.now()
    sound.visible(!document.hidden)
  }
  resize()
  motion()
  frame = requestAnimationFrame(tick)
  let timer
  const ro = new ResizeObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(resize, 140)
  })
  ro.observe(host)
  const enhance = setTimeout(upgrade, 1450)
  window.addEventListener('pointermove', handlePointer)
  document.addEventListener('visibilitychange', visibility)
  prefers.addEventListener('change', motion)
  return {
    aim(q) {
      q = clamp(q, 0, end)
      if (Math.abs(q - input) < 0.0001) return
      goal = q > input ? Math.max(q, goal) : q
      input = q
      idle = 0
    },
    pause(flag) {
      paused = flag
      if (paused) {
        clock = Math.max(3.25, clock)
        draw()
      }
    },
    restart() {
      clock = paused ? 3.5 : 0
      input = idle = goal = value = serial = 0
      fx = []
      foil = []
      lastBG = -1
      draw()
    },
    tap(x, y) {
      if (!paused) {
        burst(x, y, serial % 2 ? 'willow' : 'heart', true)
      }
    },
    destroy() {
      active = false
      cancelAnimationFrame(frame)
      clearTimeout(enhance)
      clearTimeout(timer)
      ro.disconnect()
      engine.dispose()
      window.removeEventListener('pointermove', handlePointer)
      document.removeEventListener('visibilitychange', visibility)
      prefers.removeEventListener('change', motion)
    },
  }
}
