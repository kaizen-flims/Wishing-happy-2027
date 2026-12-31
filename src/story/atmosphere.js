import { paintLandscape, glow } from '../scene/landscape.js'
import { random } from '../scene/math.js'
import { surface, grad, star, ease } from './ink.js'
import { climb } from './camera.js'

export function panorama(W, H) {
  const land = surface(W, H),
    stars = surface(W, H * 1.32)
  paintLandscape(land)
  const ctx = stars.getContext('2d')
  const r = random(5682)
  ctx.fillStyle = grad(ctx, 0, 0, W * 0.22, H * 1.3, [
    '#070625',
    '#150c32',
    '#281249',
    '#471954',
    '#230d3c',
  ])
  ctx.fillRect(0, 0, W, H * 1.32)
  ctx.globalCompositeOperation = 'lighter'
  for (let j = 0; j < 64; j++) {
    const a = r(),
      y = r() * 1.32
    glow(
      ctx,
      W * a,
      H * y,
      W * (0.12 + r() * 0.36),
      H * (0.08 + r() * 0.22),
      j % 2 ? '#6528a1' : '#974155',
      0.085,
    )
  }
  for (let j = 0; j < W * H * 0.0022; j++) {
    const u = r(),
      v = r(),
      s = 0.2 + r() ** 7 * 1.42
    ctx.fillStyle = j % 4 ? '#ffe7db' : '#ffbd79'
    ctx.globalAlpha = (0.23 + r() * 0.75) * (0.46 + Math.abs(0.5 - u))
    ctx.fillRect(u * W, H * 1.32 * v, s, s)
  }
  const floating = Array.from({ length: 122 }, () => [r(), r(), r(), r()])
  return function background(c, t, q) {
    const p = climb(q),
      w = (W / H) * 800
    c.save()
    c.drawImage(stars, 0, -H * 0.32 * (1 - p))
    if (p < 1) {
      c.globalAlpha = 1 - ease(p, 0.08, 0.83)
      const scale = 1.013 + 0.42 * p + 0.012 * Math.sin(t * 0.32)
      c.drawImage(land, (W * (1 - scale)) / 2, -H * (scale - 1) * 0.24, W * scale, H * scale)
    }
    c.restore()
    c.save()
    c.scale(H / 800, H / 800)
    c.globalCompositeOperation = 'lighter'
    glow(c, w * 0.5, 845, Math.min(w * 0.8, 565), 357, '#f3644a', 0.2 * p)
    glow(c, w * (0.46 + 0.2 * Math.sin(t * 0.33)), 465, w * 0.67, 396, '#591c93', 0.16)
    for (const [u, v, s, h] of floating) {
      const x = w * u + 7 * Math.sin(t * 0.6 + h * 20),
        y = 800 * (1 - ((v + t * 0.007 * (0.45 + s) + q * 0.014 * h) % 1))
      const f = 0.5 + 0.5 * Math.sin(t * (1.6 + s * 2) + 32 * h)
      c.globalAlpha = 0.12 + 0.83 * f
      if (s > 0.81) {
        glow(c, x, y, 9, 9, '#ffa63a', 0.44)
        star(c, x, y, 1 + s * 4 * f, '#ffe4ae', 0.2)
      } else {
        c.fillStyle = '#ffda90'
        c.fillRect(x, y, 1 + s, 1 + s)
      }
    }
    if (p < 0.9) {
      const rng = random(322)
      c.globalAlpha = 1 - p
      for (let j = 0; j < 112; j++) {
        const x = w * rng(),
          y = 617 + rng() * 103
        const a = Math.abs(x / w - 0.5)
        const pulse = Math.sin(j * 214 + t * 2.45) ** 8
        if (a < 0.1 && y < 674) continue
        c.globalAlpha = pulse * (1 - p) * 0.49
        c.fillStyle = j % 3 ? '#ffae7a' : '#ffded7'
        c.fillRect(x, y, 2 + pulse * 9, 1)
      }
    }
    c.restore()
  }
}
