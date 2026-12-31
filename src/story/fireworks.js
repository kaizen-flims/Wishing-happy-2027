import { random } from '../scene/math.js'
import { glow } from '../scene/landscape.js'
import { TAU, star, group, unit, ease, surface } from './ink.js'

export const palette = ['#ffbd57', '#ff7593', '#ffe6a6', '#cd92ff', '#ffae76']
const sparkImages = new Map()
function sparkle(col) {
  if (!sparkImages.has(col)) {
    const cv = surface(48, 48),
      g = cv.getContext('2d')
    glow(g, 24, 24, 24, 24, col, 0.22)
    glow(g, 24, 24, 10, 10, col, 0.68)
    glow(g, 24, 24, 6, 6, '#fffcd9', 1)
    sparkImages.set(col, cv)
  }
  return sparkImages.get(col)
}
const particles = new Map()
function shell(seed, shape) {
  const key = (seed % 13) + shape
  if (particles.has(key)) return particles.get(key)
  const rng = random((seed % 13) + 467),
    n = shape === 'heart' ? 144 : 158
  const rays = Array.from({ length: n }, (_, i) => {
    const a = (TAU * i) / n + (rng() - 0.5) * 0.019
    let r = Math.sqrt(1 - rng() ** 2) * (0.77 + 0.27 * rng())
    if (i % 5 === 0) r *= 0.55
    let x = Math.cos(a) * r,
      y = Math.sin(a) * r
    if (shape === 'heart') {
      const k = (i % 4 === 0 ? 0.92 : 1) * (0.98 + 0.04 * rng())
      x = Math.sin(a) ** 3 * k
      y = (-(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 1.5) / 16) * k
    }
    return {
      x,
      y,
      expiry: 1.26 + rng() * 1.53,
      weight: 0.55 + 0.98 * rng(),
      drift: rng() - 0.5,
      phase: rng() * 42,
    }
  })
  particles.set(key, rays)
  return rays
}
// Exponential drag, individual lifetimes, gravity, soft tips and fading trails.
// Draw on every renderer, including low-power browsers that never start WebGL.
export function burst(c, x, y, r, age, col, seed = 12, shape = 'willow') {
  if (age < 0 || age > 2.85 || r < 0.1) return
  const love = shape === 'heart'
  const life = love ? age * 0.85 : age
  const vel = love ? 3.47 : 2.69
  const dist = 1 - Math.exp(-vel * life)
  const length = Math.min(life, (love ? 0.105 : 0.31) * Math.min(1, 1.5 - life * 0.37))
  const last = life - length
  const tail = 1 - Math.exp(-vel * last)
  const g = love ? 0.026 : 0.14
  const light = sparkle(col)
  group(c, x, y)
  c.globalCompositeOperation = 'lighter'
  const opacity = c.globalAlpha
  glow(c, 0, 0, r * 1.53, r * 1.46, col, 0.23 * Math.exp(-1.84 * life))
  if (age < 0.29) {
    glow(c, 0, 0, r * 0.43, r * 0.43, '#ffdc97', 0.74 * (1 - age / 0.29))
    star(c, 0, 0, r * 0.39 * (1 - age / 0.29), '#fff5ce', 0.23)
  }
  c.lineCap = 'round'
  const s = Math.max(0.72, r / 146)
  for (const p of shell(seed, shape)) {
    const a = 1 - ease(life, p.expiry * 0.36, p.expiry * 0.64)
    if (a <= 0) continue
    const wind = p.drift * life * life * 0.03
    const X = r * (p.x * dist + wind),
      Y = r * (p.y * dist + life * life * g)
    const tailX = r * (p.x * tail + wind),
      tailY = r * (p.y * tail + last * last * g)
    const tw = 0.69 + 0.31 * Math.sin(life * 18 + p.phase)
    c.globalAlpha = opacity * a * (0.28 + 0.47 * tw)
    c.strokeStyle = col
    c.lineWidth = s * p.weight * (love ? 0.9 : 1.06)
    c.beginPath()
    c.moveTo(tailX, tailY)
    c.quadraticCurveTo((tailX + X) / 2, (tailY + Y) / 2 - r * g * length * 0.49, X, Y)
    c.stroke()
    c.globalAlpha = opacity * a * tw
    const sz = s * (love ? 16 : 12) * p.weight
    if (love || p.weight > 0.94) c.drawImage(light, X - sz / 2, Y - sz / 2, sz, sz)
    c.fillStyle = p.weight > 1 ? '#fff5cf' : col
    c.fillRect(X - 0.8 * s, Y - 0.75 * s, 1.55 * s, 1.55 * s)
    if (p.weight > 1.21 && age > 0.38) {
      c.globalAlpha *= 0.57
      for (let j = 1; j < 6; j++) {
        const f = j * 0.32
        c.fillRect(X + (tailX - X) * f + p.drift * j, Y + (tailY - Y) * f + j * j * 0.36, s * 1.1, s * 1.2)
      }
    }
  }
  c.restore()
}
export function ascent(c, x0, y0, x, y, p, col) {
  if (p <= 0 || p >= 1) return
  const s = sparkle(col)
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 42; i++) {
    const t = p - i * 0.008
    if (t < 0) break
    const X = x0 + (x - x0) * t + Math.sin(t * Math.PI * 2) * 4
    const Y = y0 + (y - y0) * (1 - (1 - t) ** 1.35)
    c.globalAlpha = (1 - i / 42) ** 1.5
    const sz = i === 0 ? 42 : 14
    c.drawImage(s, X - sz / 2, Y - sz / 2, sz, sz)
    if (i === 0) star(c, X, Y, 7, '#fff7df')
    c.fillStyle = '#fff2a9'
    c.fillRect(X + Math.sin(i * 5.3) * i * 0.14, Y, 1.2, 2.4)
  }
  c.restore()
}
export function skyShow(c, w, t, q, fx) {
  const opening = q < 5,
    finale = q > 53
  const rate = opening ? 0.94 : finale ? 0.74 : 2.48
  const clock = t + 0.56
  const k = Math.floor(clock / rate)
  for (let j = k - 3; j <= k + 1; j++) {
    if (j < 0) continue
    const age = clock - j * rate
    const pos = [0.19, 0.81, 0.32, 0.73, 0.1, 0.91][j % 6]
    const x = w * pos
    const y = opening || finale ? [173, 211, 113, 135, 317, 271][j % 6] : 128 + 53 * Math.cos(j * 4.1)
    const radius = Math.min(w * 0.315, 182) * (j % 3 === 2 ? 0.73 : 1)
    const col = palette[j % palette.length]
    const isHeart = j % 4 === 1
    group(c, 0, 0, 1, 0, opening || finale ? 0.98 : 0.34)
    if (age < 0) ascent(c, w * (0.5 + (pos - 0.5) * 0.67), 612, x, y, unit(age, -0.78, 0.78), col)
    else burst(c, x, y, radius, age, col, j, isHeart ? 'heart' : 'willow')
    c.restore()
  }
  for (const e of fx)
    burst(c, e.x * w, e.y * 800, Math.min(w * 0.32, 172), t - e.at, e.col, e.seed, e.shape)
}
// Thin foil slips fired out of the party popper, then falling through air.
export function confetti(c, w, age, x0, y0, rain = false) {
  if (age < 0 || age > 6) return
  const rng = random(1284)
  const cols = ['#ffde98', '#e98f52', '#ffd4db', '#e580b8', '#fff8c3', '#c399fb']
  const spread = Math.min(w * 0.84, 480)
  c.save()
  for (let i = 0; i < 180; i++) {
    const dt = age - rng() * (rain ? 2.5 : 0.48)
    const speed = rng(),
      side = rng() * 2 - 1,
      spin = 3 + rng() * 8
    if (dt <= 0) continue
    const drag = 1 - Math.exp(-dt * 1.62)
    const x = x0 + side * (rain ? w * 0.55 : spread * drag) + 17 * Math.sin(3 * dt + i)
    const y = rain ? -25 + dt * (146 + speed * 203) : y0 - (235 + speed * 400) * drag + 125 * dt ** 1.52
    if (y > 820 || y < -25 || x < 0 || x > w) continue
    group(c, x, y, 0.65 + speed * 0.68, side * dt * 2.4, 1 - ease(age, 4.5, 1.5))
    c.scale(0.18 + Math.abs(Math.sin(spin * dt + i)), 1)
    c.fillStyle = cols[i % cols.length]
    if (i % 8 === 0) star(c, 0, 0, 6, c.fillStyle)
    else c.fillRect(-2, -5, 4, 10)
    c.restore()
  }
  c.restore()
}
