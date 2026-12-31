import { sceneTime } from './cues.js'
import { mix, layout } from '../scene/math.js'
import { glow } from '../scene/landscape.js'
import {
  group,
  path,
  oval,
  grad,
  gold,
  ivory,
  ink,
  reveal,
  script,
  wrap,
  unit,
  ease,
  out,
  windowed,
  text,
  star,
  heart,
  style,
} from './ink.js'
import { envelope, letter, rocket, bow, cocoa, print } from './objects.js'
import { skyShow, confetti, ascent } from './fireworks.js'
import { climb, lampPose } from './camera.js'

// A single scroll coordinate drives reversible object motion. Time is used
// for breathing, flame flicker and fireworks, even while the reader is still.
function title(c, d, t, q, w, scale) {
  const p = ease(q, 2.55, 1.84)
  if (p === 1) return
  group(c, w / 2, 389 - p * 184, scale * (1 + p * 0.15), -0.02 * p, 1 - p)
  reveal(c, 'Happy New Year', 0, -84, 43, 'display', unit(t + 0.26, 0, 1.16), ivory, 339)
  const numbers = d.year.split('')
  const size = 166
  const fill = grad(c, 0, -68, 0, 78, ['#ffdf99', '#fffbde', '#f3b865', '#ffe9a3', '#ce823f'])
  style(c, 'book', size)
  const widths = numbers.map((n) => c.measureText(n).width)
  const full = widths.reduce((a, b) => a + b, 0)
  let x = -full / 2
  c.save()
  c.scale(Math.min(1, 337 / full), 1)
  for (let i = 0; i < numbers.length; i++) {
    const enter = out(t, 0.04 + i * 0.14, 0.95)
    const cx = x + widths[i] / 2
    group(
      c,
      cx,
      35 + (1 - enter) * 68 + 2.5 * Math.sin(t * 1.6 + i * 0.45),
      0.86 + 0.14 * enter,
      (1 - enter) * -0.18,
      enter,
    )
    c.shadowColor = '#ffaf4566'
    c.shadowBlur = 18
    text(c, numbers[i], 0, 0, size, 'book', fill)
    c.shadowBlur = 0
    c.strokeStyle = '#fffadb94'
    c.lineWidth = 0.4
    c.strokeText(numbers[i], 0, 0)
    c.restore()
    x += widths[i]
  }
  c.restore()
  for (let i = 0; i < 3; i++) {
    const f = Math.sin(t * 2.3 + i * 2.2) ** 8
    const xx = [-119, -8, 121][i],
      yy = [-30, 25, -53][i]
    group(c, xx, yy, 1, 0, f * ease(t, 0.63, 0.7))
    glow(c, 0, 0, 19, 19, '#ffbd55', 0.58)
    star(c, 0, 0, 11, '#fff6bf', t * 0.4)
    c.restore()
  }
  signed(c, d.to, 130, 74, 27, unit(t + 0.2 * q, 0.68, 1.22), gold, 310)
  const u = unit(t + 0.2 * q, 1.82, 0.66)
  if (u > 0) {
    c.save()
    c.lineWidth = 1.2
    c.strokeStyle = '#ffdf9cd1'
    c.setLineDash([405 * u, 499])
    c.stroke(
      new Path2D(
        'M-106 152 C-28 132 115 168 97 136 C89 126 79 141 83 150 C82 132 66 138 74 148 C87 162 124 149 130 142',
      ),
    )
    c.restore()
  }
  c.restore()
}
function lantern(c, w, s, t, q) {
  const a = windowed(q, 4.2, 7.92, 0.82)
  if (a <= 0) return
  group(c, w / 2, 0, s, 0, a)
  const center = 354 / s
  glow(c, 0, center - 226, 217, 124, '#100721', 0.83)
  reveal(c, 'I wrote you', 0, center - 220, 35, 'display', unit(q, 4.12, 1.32), ivory, 334)
  script(c, 'something.', -3, center - 165, 60, unit(q, 4.71, 1.36), 319)
  const lift = ease(q, 7.12, 1.72)
  const aspect = w / 800
  const [u, v, h] = lampPose(layout(aspect)[0], 0, t, q, aspect)
  const y = ((v + 0.43 * h + 0.011 * Math.sin(t * 0.42)) * 800) / s
  const x = ((u - 0.5) * w + 7.2 * Math.sin(t * 0.34)) / s
  const length = 88 * (1 - lift)
  if (lift < 0.98) {
    group(c, x, y, 1, 0.11 * Math.sin(t * 2), (1 - lift) * ease(q, 5.15, 0.55))
    path(c, 'M0 0 Q-4 ' + length * 0.75 + ' 0 ' + length, null, '#ffc673', 1.1)
    glow(c, 0, length, 36, 36, '#ff8039', 0.52)
    heart(c, 0, length, 35, '#ffe4a1')
    c.restore()
  }
  c.restore()
}
// Keep each emoji cluster intact, including the skin tone and heart selector.
// Handwritten names and the smaller colour glyphs share one baseline.
function signed(c, words, y, size, emojiSize, p, col, max) {
  const [letters, ...icons] = words.split(' ')
  const suffix = icons.join(' ')
  style(c, 'label', emojiSize)
  const tail = suffix ? c.measureText(suffix).width + 10 : 0
  style(c, 'pen', size)
  const len = Math.min(c.measureText(letters).width, max - tail)
  script(c, letters, -tail / 2 - 2, y, size, Math.min(1, p * 1.21), max - tail, col)
  if (suffix && p > 0.66) {
    const a = out(p, 0.66, 0.34)
    group(c, len / 2 + 6, y - size * 0.1 + (1 - a) * 10, 0.76 + 0.24 * a, -0.06 * (1 - a), a)
    text(c, suffix, 0, 0, emojiSize, 'label', col)
    c.restore()
  }
}
function note(c, w, s, q, t, data, scroll) {
  const a = windowed(q, 8.38, 17.14, 0.78)
  if (!a) return
  const opening = unit(q, 9, 1.5),
    g = out(q, 9.83, 1.76),
    exit = ease(q, 15.69, 1.45)
  const sc = Math.min(1.04, s)
  if (g < 1) {
    group(
      c,
      w / 2,
      642 - 226 * out(q, 8.38, 1.22) + g * 271,
      sc * (0.25 + 0.75 * out(q, 8.38, 1.36)),
      0.17 * (1 - opening),
      a * (1 - g ** 3),
    )
    envelope(c, opening)
    c.restore()
  }
  if (g <= 0) return
  const turn = ease(scroll, 15.85, 1.12)
  for (const page of [1, 0]) {
    if ((page === 0 && turn === 1) || (page === 1 && turn === 0)) continue
    const r = scroll - 6 * page
    const swing = page ? 0 : turn
    const up = page ? 1 - turn : 0
    const lines = wrap(c, data.letter[page], 291, 21.5, 'display')
    const last = page ? wrap(c, data.finale, 287, 22, 'italic') : []
    const height = page ? 180 + lines.length * 25 + last.length * 25 : 189 + lines.length * 25
    const fit = Math.min(sc, 570 / height)
    const dim = page ? turn : 1 - swing ** 3
    group(
      c,
      w / 2 + fit * (443 * swing + 27 * up),
      392 + 98 * (1 - g) - 355 * exit - 177 * swing + 18 * up,
      fit * (0.26 + g * 0.74) * (1 - exit * 0.6) * (1 - 0.13 * up),
      mix(-0.11, page ? 0.017 : -0.016, g) + 0.006 * Math.sin(t) - 0.62 * exit + 0.59 * swing + 0.11 * up,
      a * g * dim,
    )
    letter(c, 352, height)
    let y = -height / 2 + 47
    if (page) {
      signed(c, data.to, y + 21, 48, 22, unit(r, 10.65, 1.01), '#9b3635', 297)
      y += 61
    } else {
      reveal(c, 'Happy New Year', 0, y + 9, 33, 'italic', unit(r, 10, 1.09), ink, 284)
      const greeting = data.salutation.replace(/^Happy New Year /, '')
      signed(c, greeting, y + 55, 47, 22, unit(r, 10.35, 1.2), '#983438', 285)
      y += 99
    }
    for (const [i, line] of lines.entries()) {
      reveal(
        c,
        line,
        0,
        y,
        21.5,
        'display',
        unit(r, 11.24 + ((page ? 1.72 : 2.62) * i) / lines.length, 0.6),
        ink,
        295,
        true,
      )
      y += 25
    }
    if (page) {
      y += 10
      for (const [i, line] of last.entries()) {
        reveal(c, line, 0, y, 22, 'italic', unit(r, 13.12 + 0.21 * i, 0.66), '#7d2930', 292, true)
        y += 25
      }
      script(c, data.from, 78, y + 16, 41, unit(r, 13.87, 0.81), 143, '#9b3635')
    }
    for (let i = 0; i < 2; i++)
      heart(c, (i - 0.5) * 19, height / 2 - 27, 12, i === page ? '#ac4245' : '#d6ae87')
    c.restore()
  }
}
function wishes(c, w, s, q, t, d) {
  const fade = windowed(q, 15.85, 25.97, 0.83)
  if (!fade) return
  group(c, w / 2, 0, s, 0, fade)
  const top = 191 / s
  const below = 493 / s
  const pauses = [18.43, 20.98, 23.53]
  for (const i of [0, 2, 1]) {
    const at = pauses[i]
    const launch = unit(q, at - 0.89, 0.89)
    const fan = out(q, 16.01, 0.97)
    const angle = (i - 1) * (0.39 * fan + 0.1 * launch)
    const distance = 152 + 525 * launch ** 2
    const x = Math.sin(angle) * distance
    const y = below + 143 - distance * Math.cos(angle) + Math.sin(t * 2 + i) * 3
    if (launch < 1) {
      group(c, x, y + 90 * (1 - fan), 1, angle, 1 - ease(launch, 0.76, 0.24))
      rocket(c, i, t, i === Math.min(2, Math.floor((q - 15.88) / 2.55)))
      c.restore()
      if (launch > 0) ascent(c, 0, below + 144, x, y + 74, launch, '#ffcf75')
    }
    if (q >= at - 0.23 && q <= at + 2.38) {
      const p = unit(q, at - 0.23, 0.88)
      const f = 1 - ease(q, at + 1.77, 0.52)
      group(c, 0, top + 36 * (1 - p), 1, 0, f)
      glow(c, 0, 16, 238, 111, '#140822', 0.78)
      const rows = wrap(c, d.wishes[i], 323, 39, 'display')
      for (const [j, row] of rows.entries()) reveal(c, row, 0, j * 43, 39, 'display', p, ivory, 335)
      c.restore()
    }
  }
  group(c, 0, below + 142, 1, 0, 1 - ease(q, 23.16, 0.8))
  bow(c, 0, 0)
  c.restore()
  group(c, 0, top, 1, 0, windowed(q, 16.05, 18.3, 0.62))
  text(c, 'Three wishes', 0, 0, 39, 'display')
  script(c, 'for you', 0, 54, 57, unit(q, 16.42, 0.8))
  c.restore()
  c.restore()
}
function promises(c, w, s, t, q, d) {
  const alpha = windowed(q, 24.94, 35.34, 0.77)
  if (!alpha) return
  group(c, w / 2, 0, s, 0, alpha)
  const titleY = 205 / s
  glow(c, 0, titleY + 15, 280, 132, '#130522', 0.75)
  reveal(c, 'What I promise you', 0, titleY, 35, 'display', unit(q, 24.84, 0.97), ivory, 346)
  script(c, 'in ' + d.year, 0, titleY + 61, 63, unit(q, 25.1, 1.17))
  const start = 26.15,
    pop = out(q, start, 0.79)
  group(c, 0, 561 / s + pop * 113, 1.23, 0.035 * Math.sin(t * 5), 1 - ease(q, 27.33, 1.2))
  rocket(c, 2, t, true, true)
  c.restore()
  for (let i = 2; i >= 0; i--) {
    const begin = start + i * 2.91
    const p = out(q, begin, 0.98)
    if (p <= 0) continue
    const exit = ease(q, begin + 2.6, 0.71)
    const yy = mix(516 / s, 414 / s, p) - exit * 207
    group(
      c,
      exit * (i % 2 ? -156 : 156),
      yy,
      0.15 + 0.85 * p,
      0.016 * Math.sin(t * 1.8) + 0.053 * (i % 2 ? 1 : -1) + (1 - p) * 1.68 + exit * 0.82,
      p * (1 - exit),
    )
    letter(c, 335, 198)
    heart(c, 0, -72, 15, '#ac4245')
    const r = unit(q, begin + 0.12, 1.14)
    reveal(c, d.promises[i].title, 0, -27, 31, 'italic', r, '#72302f', 293, true)
    const lines = wrap(c, d.promises[i].text, 273, 22, 'display')
    for (const [j, line] of lines.entries())
      reveal(c, line, 0, 10 + j * 25, 22, 'display', r, ink, 281, true)
    for (let j = 0; j < 3; j++) oval(c, (j - 1) * 11, 75, 2.8, 2.8, i === j ? '#a33439' : '#c9a585')
    c.restore()
  }
  c.restore()
}
function toast(c, w, s, t, q, d) {
  const a = windowed(q, 34.62, 39.75, 0.73)
  if (!a) return
  const approach = out(q, 34.8, 1.64)
  const clink = 1 - ease(q, 36.49, 0.84)
  for (const side of [-1, 1]) {
    const distance = mix(w / 2 / s + 135, 93, approach) - clink * 27
    group(
      c,
      w / 2 + side * distance * s,
      310 + 60 * (1 - approach) + 4 * Math.sin(t * 2 + side),
      s,
      side * (0.24 * clink + 0.028 * Math.sin(t * 2)),
      a,
    )
    cocoa(c, t, side)
    c.restore()
  }
  group(c, w / 2, 459, s, 0, a)
  glow(c, 0, 33, 280, 145, '#130725', 0.83)
  const rows = wrap(c, d.toast, 343, 36, 'display')
  for (const [i, row] of rows.entries())
    reveal(c, row, 0, i * 40, 36, 'display', unit(q, 36.43 + i * 0.29, 1.02), ivory, 340, true)
  c.restore()
}
function photos(c, w, s, t, q, d, images) {
  if (q < 38.8 || q > 50.97) return
  const a = windowed(q, 38.9, 50.97, 0.79)
  group(c, w / 2, 142, s, 0, a)
  reveal(c, 'More of us,', 0, 0, 38, 'display', unit(q, 38.92, 0.87))
  script(c, 'please.', -3, 54, 60, unit(q, 39.21, 0.87))
  c.restore()
  const f = 10 / d.memories.length
  const fly = ease(q, 49.42, 1.3)
  for (const [i, photo] of d.memories.entries()) {
    const v = (q - 39.55 - i * f) / f
    if (v <= 0) continue
    const p = out(v, 0, 0.4)
    const pull = ease(v, 0.75, 0.32)
    const k = (i - (d.memories.length - 1) / 2) / Math.max(1, d.memories.length - 1)
    const cx = w / 2 + s * (k * 218 * pull + Math.sin(i * 21) * 75 * (1 - p))
    const y = 424 - 300 * (1 - p) + 215 * pull + 4 * Math.sin(t * 1.59 + i)
    const r =
      (1 - p) * 1.27 + mix((i % 2 ? 1 : -1) * 0.064, k * 0.43, pull) + 0.015 * Math.sin(t + i) + fly * k
    group(c, cx, y - fly * (760 + 78 * i), s * (0.08 + 0.92 * p) * (1 - 0.65 * pull), r, a * p)
    print(c, photo, i, images[i], ease(v, 0.19, 0.4))
    c.restore()
  }
}
function closing(c, w, s, q, t, d) {
  if (q < 49.25) return
  const a = windowed(q, 49.37, 53.91, 0.59)
  if (a) {
    group(c, w / 2, 288 - 160 * ease(q, 52.7, 1.18), s, 0, a)
    for (const [i, line] of ['Every wish,', 'every promise,', 'every little plan…'].entries()) {
      reveal(c, line, 0, i * 55, 43, 'italic', unit(q, 49.35 + 0.56 * i, 0.98), gold, 334, true)
    }
    reveal(c, 'They all lead back to you.', 0, 202, 26, 'display', unit(q, 51.38, 0.95), ivory, 350, true)
    c.restore()
  }
  if (q < 53.27) return
  const fade = ease(q, 53.27, 0.9)
  glow(c, w / 2, 277, 328, 181, '#100823', 0.7 * fade)
  glow(c, w / 2, 495, 365, 205, '#120923', fade * 0.86)
  glow(c, w / 2, 504, 265, 158, '#160c2a', fade * 0.78)
  group(c, w / 2, 255, Math.min(1, s), 0, fade)
  reveal(c, 'My favourite part', 0, 0, 41, 'display', unit(q, 53.27, 1.08), ivory, 342)
  reveal(c, 'of ' + d.year + '?', 0, 46, 45, 'display', unit(q, 53.8, 1.09), ivory)
  signed(c, d.to, 156, 89, 29, unit(q, 54.5, 1.14), gold, 338)
  let y = 220
  const rows = wrap(c, d.finale, 322, 23, 'display')
  for (const [i, line] of rows.entries()) {
    reveal(c, line, 0, y, 23, 'display', unit(q, 55.32 + i * 0.25, 1.04), ivory, 322, true)
    y += 28
  }
  script(c, '— ' + d.from, 0, y + 25, 45, unit(q, 56.98, 1.13))
  c.restore()
}

export function drawFilm(c, canvas, scroll, t, d, images, fx, foil) {
  const q = sceneTime(scroll)
  const H = canvas.height,
    W = canvas.width
  const w = (W / H) * 800,
    s = Math.min(1.12, w / 392)
  c.clearRect(0, 0, W, H)
  c.save()
  c.scale(H / 800, H / 800)
  skyShow(c, w, t, q, fx)
  const opacity = 0.31 + 0.44 * climb(q)
  const central = windowed(q, 3.53, 9.2, 1.03)
  glow(c, w / 2, 400, Math.min(w * 0.71, 548), 347, '#10071e', opacity * (1 - central))
  if (central > 0) glow(c, w / 2, 411, 164, 162, '#ffa124', central * (0.18 + Math.sin(t * 5) * 0.025))
  if (q > 49 && q < 54) glow(c, w / 2, 447, 312, 192, '#190d32', 0.71 * windowed(q, 49, 54, 0.57))
  for (const e of foil) confetti(c, w, t - e.at, w / 2, e.y, e.rain)
  title(c, d, t, q, w, Math.min(1.31, w / 398))
  lantern(c, w, s, t, q)
  note(c, w, s, q, t, d, scroll)
  wishes(c, w, s, q, t, d)
  promises(c, w, s, t, q, d)
  toast(c, w, s, t, q, d)
  photos(c, w, s, t, q, d, images)
  closing(c, w, s, q, t, d)
  c.restore()
}
