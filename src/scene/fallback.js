import { random, layout, noiseField } from './math.js'
import { glow } from './landscape.js'

// A second, lightweight rendering path for phones without WebGL2.
export function makeShade() {
  const cv = document.createElement('canvas'),
    c = cv.getContext('2d')
  cv.width = 460
  cv.height = 500
  c.translate(230, 250)
  const rng = random(741),
    n = noiseField(333)
  glow(c, 0, 26, 214, 212, '#ff5413', 0.29)
  glow(c, 0, 49, 142, 142, '#ff912a', 0.48)
  const shade = new Path2D('M-46 74 Q-59 25 -51 -65 C-50 -91 50 -91 51 -65 Q59 25 46 74 Q0 95 -46 74')
  c.save()
  c.clip(shade)
  const g = c.createLinearGradient(0, -84, 0, 79)
  ;['#c73d17', '#ef5a15', '#ff922c', '#ffbd44', '#ffda7b', '#ffb335'].forEach((v, i) =>
    g.addColorStop(i / 5, v),
  )
  c.fillStyle = g
  c.fillRect(-60, -85, 120, 178)
  glow(c, 3, 55, 47, 85, '#fff5bc', 0.92)
  for (let j = -83; j <= 86; j++)
    for (let i = -56; i <= 55; i++) {
      const a =
        (n(i * 0.33, j * 0.24) - 0.48) * 0.28 + (n(i * 0.18, j * 0.06) - 0.47) * 0.25 + (rng() - 0.52) * 0.2
      c.globalAlpha = Math.abs(a)
      c.fillStyle = a > 0 ? '#fff4ae' : '#630509'
      c.fillRect(i, j, 1.1, 1.1)
    }
  c.globalAlpha = 1
  for (let i = -2; i <= 2; i++) {
    c.strokeStyle = '#a0360d44'
    c.lineWidth = 1.1
    c.beginPath()
    c.moveTo(i * 22 - 4, -87)
    c.quadraticCurveTo(i * 25 - 4, 1, i * 19 - 1, 84)
    c.stroke()
  }
  c.fillStyle = '#962a0d92'
  c.fill(new Path2D('M10 0 C-31 -25 -1 -42 9 -27 C22 -46 47 -24 10 0'))
  for (let i = 0; i < 45; i++) {
    c.save()
    c.translate(rng() * 105 - 52, rng() * 125 - 62)
    const k = rng() * 0.65
    c.scale(k, k)
    c.fill(new Path2D('M0 -7 Q0 0 5 0 Q0 0 0 7 Q0 0 -5 0 Q0 0 0 -7'))
    c.restore()
  }
  c.restore()
  c.fillStyle = '#ffda6c'
  c.strokeStyle = '#ae561e'
  c.lineWidth = 1.7
  c.beginPath()
  c.ellipse(0, 73, 46, 11, 0, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  c.fillStyle = '#fff9b3'
  c.beginPath()
  c.ellipse(0, 75, 3, 8, 0, 0, Math.PI * 2)
  c.fill()
  glow(c, 0, 75, 52, 40, '#fff4ae', 0.87)
  return cv
}
export function fallback(canvas) {
  const c = canvas.getContext('2d'),
    r = random(342)
  const sprite = makeShade()
  const mote = document.createElement('canvas')
  mote.width = mote.height = 24
  glow(mote.getContext('2d'), 12, 12, 12, 12, '#ffb361')
  const remote = Array.from({ length: 78 }, (_, i) => {
    const u = r() * 0.42 + 0.08
    return [
      0.5 + (i % 2 ? 1 : -1) * u,
      0.745 - r() ** 2 * (0.075 + 0.44 * u),
      0.003 + r() ** 3 * 0.016,
      r() * 0.5 - 0.25,
      11,
    ]
  })
  const dust = Array.from({ length: 165 }, () => [r(), r(), r()])
  let bursts = []
  return {
    size(w, h) {
      canvas.width = w
      canvas.height = h
    },
    draw(t, wind, lift) {
      const W = canvas.width,
        H = canvas.height
      c.clearRect(0, 0, W, H)
      ;[...layout(W / H), ...remote].forEach(([u, v, h, roll, d], i) => {
        const x = u * W + H * (0.009 * Math.sin(i * 81 + t * 0.34) + (wind.x * 0.078) / d)
        const y =
          H *
          (v +
            0.011 * Math.sin(i * 61 + t * 0.42) +
            (wind.y * 0.05) / d -
            (i < 8 ? lift * (i % 3 === 0 ? 1 : 0.72) : 0))
        const k = (h * H) / 164
        c.save()
        c.translate(x, y)
        c.rotate(-roll + 0.04 * Math.sin(i + t * 0.6))
        c.scale(k, k)
        c.drawImage(sprite, -230, -250)
        c.restore()
      })
      c.globalCompositeOperation = 'lighter'
      for (const [x, y, s] of dust) {
        const a = 0.47 + 0.42 * Math.sin(t * 1.7 + 341 * s)
        c.globalAlpha = a
        const sz = ((s * 8 + 1) * H) / 850
        c.drawImage(mote, x * W + Math.sin(s * 24 + t) * 7, H * (1 - ((y + t * 0.008) % 1)), sz, sz)
      }
      bursts = bursts.filter((b) => t - b.t < 2.2)
      for (const b of bursts) {
        const age = t - b.t
        c.lineWidth = H * 0.002
        c.strokeStyle = b.color
        for (const [vx, vy, lifetime] of b.shot) {
          c.globalAlpha = Math.max(0, 1 - (age / lifetime) ** 2)
          c.beginPath()
          for (let j = 0; j < 5; j++) {
            const at = Math.max(0, age - j * 0.035),
              dist = H * b.radius * (1 - Math.exp(-at * 2.7))
            c.lineTo(b.x * W + vx * dist, b.y * H + vy * dist + H * 0.067 * at ** 2)
          }
          c.stroke()
        }
      }
      c.globalAlpha = 1
      c.globalCompositeOperation = 'source-over'
    },
    shoot(x, y, color, radius, t) {
      const shot = Array.from({ length: 118 }, (_, i) => {
        const a = i * 2.39996,
          v = Math.sqrt(r())
        return [Math.sin(a) * v, Math.cos(a) * v, 0.75 + r() * 1.4]
      })
      if (bursts.length === 6) bursts.shift()
      bursts.push({ x, y, color, radius, t, shot })
    },
    dispose() {},
  }
}
