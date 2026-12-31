import { random, noiseField, clamp, mix, horizon } from './math.js'

const TAU = 2 * Math.PI
export function glow(c, x, y, w, h, color, opacity = 1) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  c.globalAlpha *= opacity
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function dot(c, x, y, r, col) {
  c.fillStyle = col
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

function starlight(c, x, y, r, col) {
  glow(c, x, y, 6 * r, 6 * r, col, 0.21)
  c.save()
  c.translate(x, y)
  c.fillStyle = col
  c.beginPath()
  c.moveTo(0, -r * 3.8)
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0, 0, 3.8 * r, 0)
    c.rotate(Math.PI / 2)
  }
  c.fill()
  c.restore()
}

// A domain-warped dust field painted once at startup. The dark central band
// leaves room for type. Celestial objects are drawn separately at full resolution.
function sky(c, W, H) {
  const rng = random(1924),
    n = noiseField(312)
  const stops = [
    [0, 6, 8, 32],
    [0.23, 22, 21, 65],
    [0.45, 46, 32, 92],
    [0.61, 94, 56, 131],
    [0.69, 165, 87, 144],
    [0.737, 248, 145, 138],
    [0.77, 255, 207, 150],
    [1, 255, 207, 150],
  ]
  const off = document.createElement('canvas')
  const h = (off.height = Math.min(800, Math.round(H * 0.78))),
    w = (off.width = Math.round((h * W) / H / 0.78))
  const g = off.getContext('2d'),
    im = g.createImageData(w, h)
  let level = 0
  for (let y = 0, p = 0; y < h; y++) {
    const v = (y / h) * 0.78
    if (v > stops[level + 1][0]) level++
    const a = stops[level],
      b = stops[level + 1],
      t = (v - a[0]) / (b[0] - a[0])
    for (let x = 0; x < w; x++) {
      const u = x / w,
        edge = Math.abs(u - 0.5),
        X = x / h
      const drift = n(3 * X, v * 4) * 0.4 + n(6 * X, v * 8) * 0.1
      const yy = v * 6 + drift
      const field =
        n(X * 5, yy) * 0.48 +
        n(X * 13, yy * 2.7) * 0.26 +
        n(X * 29, yy * 5.1) * 0.15 +
        n(X * 56, yy * 11) * 0.08 +
        n(X * 126, yy * 22) * 0.06 +
        n(X * 280, yy * 46) * 0.04
      const stripe = v + 0.54 * u - 0.58 + drift * 0.34
      const nebula = Math.pow(field, 3.1) * Math.exp(-stripe * stripe * 46) * (0.45 + edge * 2.1)
      const haze = Math.exp(-((v - 0.68) ** 2) * 190)
      const cloud = (n(X * 7, v * 83 + field * 3) * 0.68 + n(14 * X, 160 * v) * 0.32 - 0.5) * haze
      const shade = 1 - edge * edge * 0.96 - 0.24 * Math.exp(-14 * edge * edge - 32 * (v - 0.4) ** 2)
      const d = (rng() - 0.5) * 3 + (field - 0.5) * 18
      im.data[p++] = mix(a[1], b[1], t) * shade + d + nebula * 104 + cloud * 56
      im.data[p++] = mix(a[2], b[2], t) * shade + d + nebula * 71 + cloud * 30
      im.data[p++] = mix(a[3], b[3], t) * shade + d + nebula * 144 + cloud * 19
      im.data[p++] = 255
    }
  }
  g.putImageData(im, 0, 0)
  c.drawImage(off, 0, 0, W, H * 0.78)
  const k = Math.max(0.6, H / 950)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < Math.min(12000, W * H * 0.006); i++) {
    const u = rng(),
      v = rng() * 0.72,
      size = rng() ** 6
    const bright = clamp((0.73 - v) * 3) * (0.5 + Math.abs(u - 0.5))
    c.globalAlpha = (0.25 + size * 0.71) * bright
    const color = rng() > 0.77 ? '#ffd29d' : '#d6dcff'
    if (size > 0.98 && i % 3 === 0) starlight(c, u * W, v * H, k * (0.75 + rng() * 1.3), color)
    else dot(c, u * W, v * H, (0.32 + size * 0.83) * k, color)
  }
  c.globalAlpha = 1
  for (const [u, v, sz] of [
    [0.258, 0.292, 0.09],
    [0.888, 0.12, 0.135],
    [0.685, 0.56, 0.046],
  ]) {
    const x = u * W,
      y = v * H,
      d = Math.min(W, H) * sz
    const trail = c.createLinearGradient(x, y, x + d, y - 0.49 * d)
    trail.addColorStop(0, '#fff8eabb')
    trail.addColorStop(1, '#fffaf000')
    c.fillStyle = trail
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + d, y - 0.49 * d)
    c.lineTo(x, y + k * 1.6)
    c.fill()
    glow(c, x, y, k * 6, k * 6, '#fce4c9', 0.4)
  }
  const x = W * (W / H <= 1 ? 0.5 : 0.66),
    y = H * (W / H <= 1 ? 0.145 : 0.14)
  const r = Math.min(W * 0.052, H * 0.031)
  glow(c, x, y, r * 5, r * 5, '#f3a579', 0.135)
  glow(c, x, y, r * 1.9, r * 1.9, '#ffcd81', 0.14)
  c.save()
  c.translate(x, y)
  c.rotate(-0.65)
  c.shadowBlur = r * 0.4
  c.shadowColor = '#ffd099ab'
  c.fillStyle = '#fff0c8'
  c.beginPath()
  c.arc(0, 0, r, 0.92, Math.PI * 2 - 0.92)
  c.bezierCurveTo(-0.64 * r, -0.87 * r, -0.64 * r, 0.87 * r, 0.606 * r, 0.796 * r)
  c.fill()
  c.restore()
  starlight(c, x + r * 0.86, y - r * 0.55, r * 0.072, '#fff5ca')
  c.globalCompositeOperation = 'source-over'
}

function pine(c, x, y, h, rng, col) {
  c.save()
  c.translate(x, y)
  c.rotate((rng() - 0.5) * 0.13)
  c.fillStyle = col
  c.beginPath()
  c.moveTo(0, -h)
  for (let i = 1; i <= 24; i++) {
    const w = h * (0.013 + i * 0.0062) * (0.6 + 0.56 * rng())
    c.lineTo(w, -h + (i * h) / 23)
    c.lineTo(0.42 * w, -h + (i * h) / 23 - 0.02 * h)
  }
  for (let i = 24; i > 0; i--) {
    const w = h * (0.013 + i * 0.0062) * (0.6 + 0.56 * rng())
    c.lineTo(-w, -h + (i * h) / 23)
    c.lineTo(-0.42 * w, -h + (i * h) / 23 - 0.02 * h)
  }
  c.fill()
  c.restore()
}

// Layered, displaced height profiles. Lighting uses the local slope and
// elevation to separate rock faces from the forest at lower elevations.
function mountains(c, W, H, Y) {
  const r = random(19),
    n = noiseField(122)
  const bands = [
    [0.13, 0.008, [149, 85, 136], [246, 156, 140]],
    [0.16, 0.022, [99, 65, 125], [219, 121, 141]],
    [0.2, 0.06, [63, 43, 101], [167, 90, 130]],
    [0.23, 0.125, [36, 30, 75], [122, 68, 118]],
    [0.32, 0.21, [18, 19, 53], [74, 45, 93]],
    [0.42, 0.31, [9, 13, 36], [46, 32, 71]],
  ]
  for (const [b, [rise, cut, col, fog]] of bands.entries()) {
    const heights = new Float32Array(W)
    const pixels = c.getImageData(0, 0, W, Y)
    for (let x = 0; x < W; x++) {
      const u = x / W,
        d = Math.abs(u - 0.5 + 0.04 * Math.sin(b * 11))
      const X = u * (W / H < 1 ? 1.1 : 1.6) + 76 * b
      let q = 0
      for (let i = 0; i < 8; i++) {
        const f = 2 ** i
        q += ((1 - Math.abs(2 * n(f * X * 5, b * 2.5 + 0.34) - 1) - 0.5) * 0.53) / f ** 0.86
      }
      heights[x] = H * rise * (d * 1.33 - cut * 1.85 + 0.04 + q * (0.39 + d * 0.96))
    }
    for (let x = 0; x < W; x++) {
      const top = Y - Math.round(heights[x])
      if (top >= Y) continue
      const side = Math.sign(W * 0.5 - x)
      const slope = (heights[Math.min(W - 1, x + 2)] - heights[Math.max(0, x - 2)]) / 4
      const lit = clamp(-slope * side * 1.7)
      for (let y = top; y < Y; y++) {
        const t = (y - top) / H
        const ash = (n(x * 0.071, y * 0.055) + n(x * 0.019, y * 0.018) - 1) * 0.16
        const mask = clamp(
          0.2 +
            b * -0.04 +
            (0.43 - Math.abs(x / W - 0.5)) * 0.62 +
            t * 1.72 +
            ash +
            lit * 0.15 * Math.exp(-38 * t),
        )
        let p = (y * W + x) * 4
        for (let i = 0; i < 3; i++) pixels.data[p++] = mix(col[i], fog[i], mask) + (r() - 0.5) * 3
      }
    }
    c.putImageData(pixels, 0, 0)
    if (b >= 3) {
      const ink = 'rgb(' + col.join(',') + ')'
      for (let x = 0; x < W; x += 1 + r() * 2) {
        const h = heights[Math.floor(x)]
        if (h > 0) pine(c, x, Y - h + 1, H * (0.001 + r() ** 2 * 0.0035) * (b - 2), r, ink)
      }
    }
  }
  // Warm windows on both banks with gaps of unlit shoreline.
  c.globalCompositeOperation = 'lighter'
  const k = H / 900
  for (let i = 0; i < W * 0.51; i++) {
    const u = r(),
      x = u * W
    if (Math.abs(u - 0.5) < 0.09 || n(u * 22, 17) < 0.33) continue
    const y = Y - 1 - r() ** 2 * (0.004 + 0.018 * n(u * 40, 2)) * H
    const size = (0.28 + r() ** 4 * 1.15) * k
    glow(c, x, y, size * 6, size * 5, '#ff681d', 0.39)
    dot(c, x, y, size, '#ffb554')
  }
  glow(c, 0.5 * W, Y, 0.29 * W, H * 0.052, '#ff9b5f', 0.29)
  c.globalCompositeOperation = 'source-over'
}

function lake(c, W, H, Y) {
  const rng = random(112),
    n = noiseField(222)
  const im = c.getImageData(0, 0, W, H),
    a = im.data
  for (let y = Y; y < H; y++) {
    const t = (y - Y) / (H - Y),
      f = 0.25 + 1.5 * t
    const waveY = (y * 1.24) / (H / 950)
    for (let x = 0; x < W; x++) {
      const u = x / W
      const wave = n(x / (f * 22), waveY) + n(x / (f * 55), waveY * 0.39) - 1
      const j = Math.min(Y - 1, Math.round(Y - (y - Y) * 0.87 + H * f * 0.045 * wave))
      const i = clamp(Math.round(x + W * 0.013 * f * wave), 0, W - 1)
      const from = (j * W + i) * 4
      let p = (y * W + x) * 4
      const shimmer = clamp((wave - 0.06) * 2.6) * (0.6 + rng() * 0.6)
      const glowBand = Math.exp(-(((u - 0.5 + 0.08 * f * wave) / (f * 0.067)) ** 2))
      const light = glowBand * (0.06 + shimmer) * clamp(1.28 - 1.17 * t)
      const reflection = 0.71 - 0.56 * t + wave * 0.31
      a[p++] = a[from] * reflection + light * 237 + 8 + shimmer * 12
      a[p++] = a[from + 1] * reflection + light * 140 + 7 + shimmer * 9
      a[p++] = a[from + 2] * reflection + light * 54 + 24 + shimmer * 24
      a[p++] = 255
    }
  }
  c.putImageData(im, 0, 0)
  for (let j = 0; j < 1500; j++) {
    const x = rng() * W,
      u = x / W
    if (Math.abs(u - 0.5) < 0.08 || n(u * 22, 17) < 0.43) continue
    const depth = rng() ** 3,
      y = Y + depth * H * 0.095
    c.fillStyle = 'rgba(255,154,76,' + 0.68 * (1 - depth) * rng() + ')'
    c.fillRect(x, y, ((0.75 + depth * 6) * rng() * H) / 660, H / 1150)
  }
}

// Two seated silhouettes in a skiff, drawn in local boat coordinates.
function boat(c, W, H) {
  const width = Math.min(W * 0.205, H * 0.142),
    x = W * 0.5,
    y = H * 0.834
  glow(c, x, y, width * 0.71, width * 0.056, '#0a061c', 0.84)
  c.save()
  c.translate(x, y)
  c.scale(width / 160, width / 160)
  const ink = '#100d23'
  c.fillStyle = ink
  const path = (d) => c.fill(new Path2D(d))
  path('M-82 -20 Q-33 -8 20 -12 Q68 -12 82 -23 L69 -5 Q47 3 -57 0 Z')
  path('M-26 -12 Q-25 -32 -17 -37 L-12 -40 L-11 -48 L0 -49 L1 -39 Q9 -37 12 -29 L15 -12Z')
  dot(c, -7, -48, 8.6, ink)
  path('M-16 -49 Q-17 -58 -7 -58 L1 -56 Q6 -52 0 -43 L-14 -45Z')
  path('M1 -11 Q1 -29 4 -37 Q2 -47 10 -50 Q21 -51 22 -38 Q28 -34 29 -10Z')
  dot(c, 10, -44, 7.7, ink)
  c.strokeStyle = '#ffbb78'
  c.lineWidth = 0.86
  c.stroke(
    new Path2D(
      'M-81 -20 Q-50 -13 -22 -13 M30 -12 Q66 -14 82 -23 M-16 -51 Q-15 -60 -6 -58 M12 -51 Q19 -51 21 -41',
    ),
  )
  c.strokeStyle = ink
  c.lineWidth = 2.4
  c.stroke(new Path2D('M-30 -22 L-87 4 M-86 4 L-76 0'))
  const rng = random(78)
  for (let i = 0; i < 78; i++) {
    const depth = rng()
    c.globalAlpha = 0.64 * (1 - depth)
    c.fillRect((rng() - 0.5) * (depth < 0.26 ? 118 : 46) - 7, depth * 48, 5 + rng() * 17, 1.1)
  }
  c.restore()
}

function shore(c, W, H) {
  const rnd = random(14)
  // Shadowy clumps of wild grass, with occasional rim-lit seeds.
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(W, 0)
      c.scale(-1, 1)
    }
    for (let i = 0; i < 490; i++) {
      const u = rnd() * 0.32,
        x = u * W
      const h = Math.pow(1 - u / 0.32, 2.6) * H * (0.06 + 0.19 * rnd()) + 0.035 * H
      const col = i % 6 === 0 ? '#16132d' : '#07091c'
      const bend = (rnd() - 0.39) * h * 0.87
      c.fillStyle = col
      c.beginPath()
      c.moveTo(x, H + 2)
      c.quadraticCurveTo(x + bend * 0.15, H - h * 0.7, x + bend, H - h)
      c.quadraticCurveTo(x + bend * 0.15 + H * 0.0024, H - h * 0.7, x + H * 0.004, H + 2)
      c.fill()
      if (i % 9 === 0) {
        for (let j = 0; j < 10; j++)
          dot(c, x + bend * (1 - j * 0.025) + rnd() * 4, H - h + j * h * 0.011, h * rnd() * 0.022, col)
      }
    }
    c.restore()
  }
  const g = c.createLinearGradient(0, H * 0.86, 0, H)
  g.addColorStop(0, '#04061800')
  g.addColorStop(1, '#050719c0')
  c.fillStyle = g
  c.fillRect(0, H * 0.86, W, H)
}

export function paintLandscape(canvas) {
  const c = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
  const W = canvas.width,
    H = canvas.height,
    Y = Math.round(H * horizon)
  sky(c, W, H)
  mountains(c, W, H, Y)
  lake(c, W, H, Y)
  boat(c, W, H)
  shore(c, W, H)
}
