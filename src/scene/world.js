import { paintLandscape, glow } from './landscape.js'
import { layout, random, horizon, clamp } from './math.js'
import { fallback } from './fallback.js'

// The lake has a separate composite pass so the still landscape never needs
// to be sampled back from WebGL. Narrow horizontal glints follow the lanterns.
function launchTrails(c, W, H, t, rockets) {
  for (const { x, y, start } of rockets) {
    const progress = clamp((t - start) / 0.63)
    const x0 = 0.5 + (x - 0.5) * 0.52
    const px = (s) => W * (x0 + (x - x0) * s)
    const py = (s) => H * (horizon + (y - horizon) * (1 - (1 - s) ** 1.5))
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.fillStyle = '#ffe19f'
    for (let i = 0; i < 35; i++) {
      const k = i / 35,
        s = Math.max(0, progress - k * 0.31)
      const size = H * 0.003 * (1 - k)
      c.globalAlpha = 1 - k
      c.fillRect(px(s) + Math.sin(i * 45) * k * 4, py(s), size, size * 1.4)
    }
    c.globalAlpha = 1
    glow(c, px(progress), py(progress), H * 0.012, H * 0.012, '#ffa333')
    c.restore()
  }
}

function water(c, W, H, t, lift, flashes) {
  c.clearRect(0, 0, W, H)
  const rng = random(2322),
    aspect = W / H
  c.globalCompositeOperation = 'lighter'
  const sources = layout(aspect)
    .slice(0, 5)
    .map(([x, y, h], i) => ({
      x: x + (0.009 * Math.sin(i * 81 + t * 0.34)) / aspect,
      color: '#ff8124',
      power: (1 - lift) * h * 5,
    }))
  sources.push({ x: 0.5, color: '#ffd494', power: 0.58 })
  for (const f of flashes) {
    const power = 0.9 * Math.exp(-2.8 * (t - f.t))
    glow(c, W * f.x, H * f.y, H * f.radius * 1.6, H * f.radius * 1.6, f.color, power * 0.31)
    sources.push({ ...f, power })
  }
  for (const { x, color, power } of sources) {
    const X = x * W
    glow(c, X, H * 0.81, H * 0.068, H * 0.128, color, power * 0.19)
    c.fillStyle = color
    for (let i = 0; i < 140; i++) {
      const v = rng() ** 1.7,
        w = (0.001 + rng() * 0.014) * H
      const dx = (rng() + rng() - 1) * (0.017 + 0.048 * v)
      const strength = (0.5 + 0.5 * Math.sin(t * 2 + i * 17 + v * 36)) ** 2
      c.globalAlpha = power * (0.77 - 0.4 * v) * strength
      c.fillRect(
        X + (dx + 0.004 * Math.sin(t * 1.3 + i)) * H - w * 0.5,
        H * (horizon + v * 0.213),
        w,
        0.5 + rng() * 1.4,
      )
    }
    c.globalAlpha = 1
  }
  // Mask reflections behind the skiff and the seated pair.
  c.globalCompositeOperation = 'destination-out'
  c.save()
  c.translate(0.5 * W, 0.834 * H)
  const boatScale = Math.min(W * 0.205, H * 0.142) / 160
  c.scale(boatScale, boatScale)
  c.fill(new Path2D('M-82 -20 L-26 -14 L-16 -58 L16 -58 L30 -14 L82 -23 L69 -5 L55 2 L-58 1Z'))
  c.restore()
  c.globalCompositeOperation = 'source-over'
}

export function startWorld(host, onBurst) {
  const scenery = host.querySelector('.land'),
    glints = host.querySelector('.water')
  const c = glints.getContext('2d')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let canvas = host.querySelector('.sky'),
    engine = fallback(canvas)
  let disposed = false,
    raf,
    resizeTimer,
    last = 0,
    t = 0,
    quality = 1,
    slow = 0
  let current = 0,
    lift = 0,
    next = 0,
    serial = 0,
    flashes = [],
    rockets = [],
    lastWater = -1
  const wind = { x: 0, y: 0 },
    target = { x: 0, y: 0 }
  const palette = ['#ffbd55', '#ff7d97', '#ffe0a3', '#c797ff']
  function size() {
    const w = host.clientWidth,
      h = host.clientHeight
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2450000 / (w * h)))
    const W = Math.max(1, Math.round(w * ratio)),
      H = Math.max(1, Math.round(h * ratio))
    if (scenery.width !== W || scenery.height !== H) {
      scenery.width = glints.width = W
      scenery.height = glints.height = H
      paintLandscape(scenery)
    }
    engine.size(Math.round(W * quality), Math.round(H * quality))
    render()
  }
  function resize() {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(size, 120)
  }
  function shoot(x, y) {
    const color = palette[serial++ % 4],
      radius =
        (0.16 + 0.047 * Math.sin(serial * 78)) * Math.min(1, 0.34 + host.clientWidth / host.clientHeight)
    engine.shoot(x, y, color, radius, t)
    if (flashes.length === 8) flashes.shift()
    flashes.push({ x, y, color, radius, t })
    onBurst()
  }
  function render() {
    engine.draw(t, wind, lift)
    if (t - lastWater > 1 / 28 || motion.matches || !last) {
      flashes = flashes.filter((f) => t - f.t < 1.5)
      water(c, glints.width, glints.height, t, lift, flashes)
      launchTrails(c, glints.width, glints.height, t, rockets)
      lastWater = t
    }
  }
  function tick(now) {
    raf = requestAnimationFrame(tick)
    if (document.hidden) return
    if (motion.matches) return
    const ms = now - last
    if (ms < (quality < 0.85 ? 31 : 15)) return
    const dt = Math.min(ms, 120) * 0.001
    last = now
    t += dt
    for (const axis of ['x', 'y']) wind[axis] += (target[axis] - wind[axis]) * 0.048
    lift += ((current === 4 ? 1 : 0) - lift) * (1 - Math.exp(-dt * 3.2))
    while (rockets.length && t - rockets[0].start >= 0.63) {
      const rocket = rockets.shift()
      shoot(rocket.x, rocket.y)
    }
    if (current === 4 && t > next) {
      const compact = host.clientWidth / host.clientHeight < 0.86
      const x = 0.18 + 0.048 * Math.cos(serial * 8.8)
      rockets.push({
        x: serial % 2 ? x : 1 - x,
        y: (compact ? 0.14 : 0.21) + 0.136 * (0.5 + 0.5 * Math.sin(serial * 5.2)),
        start: t,
      })
      next = t + 0.86 + 0.14 * Math.cos(serial)
    }
    if (ms > 45 && ms < 1000) slow++
    else slow = Math.max(0, slow - 1)
    if (slow > 15 && quality > 0.67) {
      quality *= 0.8
      size()
      slow = 0
    }
    render()
  }
  function resetMotion() {
    flashes = []
    rockets = []
    lift = current === 4 ? 1 : 0
    render()
  }
  function pointer(e) {
    if (motion.matches || e.pointerType === 'touch') return
    target.x = e.clientX / innerWidth - 0.5
    target.y = e.clientY / innerHeight - 0.5
  }
  function lost() {
    if (disposed) return
    const replacement = document.createElement('canvas')
    replacement.className = 'sky'
    canvas.replaceWith(replacement)
    engine.dispose()
    canvas = replacement
    engine = fallback(canvas)
    size()
  }
  async function enhanced() {
    const view = document.createElement('canvas')
    const ctx = view.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
    if (!ctx) return
    try {
      const { startGPU } = await import('./gpu.js')
      if (disposed) return
      const model = startGPU(view, ctx)
      model.size(canvas.width, canvas.height)
      model.draw(t, wind, lift)
      view.className = 'sky webgl'
      view.addEventListener('webglcontextlost', lost, { once: true })
      engine.dispose()
      engine = model
      canvas.replaceWith(view)
      canvas = view
    } catch (error) {
      console.warn('Retaining the paper canvas renderer.', error)
    }
  }
  size()
  raf = requestAnimationFrame(tick)
  const upgrade = setTimeout(enhanced, 1300)
  motion.addEventListener('change', resetMotion)
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', pointer)
  return {
    chapter(i) {
      current = i
      rockets = []
      next = t + 0.04
      if (motion.matches) {
        lift = i === 4 ? 1 : 0
        render()
      }
    },
    burst(x, y) {
      if (!motion.matches) shoot(clamp(x, 0.04, 0.96), clamp(y, 0.09, 0.63))
    },
    dispose() {
      disposed = true
      clearTimeout(upgrade)
      clearTimeout(resizeTimer)
      cancelAnimationFrame(raf)
      engine.dispose()
      motion.removeEventListener('change', resetMotion)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', pointer)
    },
  }
}
