import { clamp, smooth } from '../scene/math.js'
import { glow } from '../scene/landscape.js'
export const TAU = Math.PI * 2
export const gold = '#ffdf9c',
  ivory = '#fff7e5',
  ink = '#471f30'
export const unit = (v, start, length) => clamp((v - start) / length)
export const ease = (v, start, length) => smooth(unit(v, start, length))
export const out = (v, start = 0, length = 1) => 1 - (1 - unit(v, start, length)) ** 3
export const windowed = (v, start, end, len = 0.5) => ease(v, start, len) * (1 - ease(v, end - len, len))
export function surface(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(w)
  canvas.height = Math.ceil(h)
  return canvas
}
export function group(c, x, y, s = 1, roll = 0, opacity = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(roll)
  c.scale(s, s)
  c.globalAlpha *= clamp(opacity)
}
export function oval(c, x, y, w, h, col) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, TAU)
  c.fillStyle = col
  c.fill()
}
export function path(c, d, fill, stroke, width = 1) {
  const p = typeof d === 'string' ? new Path2D(d) : d
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(p)
  }
  return p
}
export function grad(c, x, y, x1, y1, cols) {
  const g = c.createLinearGradient(x, y, x1, y1)
  cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col))
  return g
}
export function star(c, x, y, r, col = gold, rotation = 0) {
  group(c, x, y, r, rotation)
  c.beginPath()
  c.moveTo(0, -1)
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0, 0, 1, 0)
    c.rotate(Math.PI / 2)
  }
  c.fillStyle = col
  c.fill()
  c.restore()
}
export function heart(c, x, y, size, col) {
  group(c, x, y, size / 100)
  path(c, 'M0 41 C-12 31 -49 9 -49 -14 C-49 -45 -13 -51 0 -24 C14 -51 49 -44 49 -14 C49 9 13 30 0 41', col)
  c.restore()
}
export const fonts = {
  book: '500 SIZEpx "Cormorant Garamond"',
  italic: 'italic 500 SIZEpx "Cormorant Garamond"',
  display: '600 SIZEpx "Cormorant Garamond"',
  pen: '400 SIZEpx "Pinyon Script"',
  label: '500 SIZEpx "DM Sans"',
  bold: '700 SIZEpx "DM Sans"',
}
export function style(c, face, size) {
  c.font =
    fonts[face].replace('SIZE', size.toFixed(2)) +
    ', "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'
  c.textBaseline = 'alphabetic'
  c.textAlign = 'center'
}
export function text(c, str, x, y, size, face = 'book', color = ivory, max = 9999) {
  style(c, face, size)
  c.fillStyle = color
  c.fillText(str, x, y, max)
}
export function wrap(c, str, width, size, face = 'book') {
  style(c, face, size)
  const lines = []
  let row = ''
  for (const w of str.split(' ')) {
    const next = row ? row + ' ' + w : w
    if (row && c.measureText(next).width > width) {
      lines.push(row)
      row = w
    } else row = next
  }
  if (row) lines.push(row)
  return lines
}
// Each token comes into focus on its own beat. Widths are measured in
// context so the settled line keeps its original kerning.
export function reveal(c, str, x, y, size, face, progress, col = ivory, max = 999, byWord = false) {
  if (progress <= 0) return
  style(c, face, size)
  const length = c.measureText(str).width
  const scale = Math.min(1, max / Math.max(1, length))
  group(c, x, y, 1)
  c.scale(scale, 1)
  c.fillStyle = col
  if (progress >= 1) {
    c.fillText(str, 0, 0)
    c.restore()
    return
  }
  const pieces = byWord ? str.split(/(?<=\s)/u) : Array.from(str)
  let prefix = ''
  for (const [i, part] of pieces.entries()) {
    const p = out(progress, (0.68 * i) / Math.max(1, pieces.length - 1), 0.32)
    if (!p) break
    const w = c.measureText(part).width
    const xx = -length * 0.5 + c.measureText(prefix + part).width - w * 0.5
    prefix += part
    group(c, xx, (1 - p) * size * 0.58, 1 - (1 - p) * 0.21, (1 - p) * 0.087, p)
    c.fillText(part, 0, 0)
    c.restore()
  }
  c.restore()
}
// Trace the script at the nib, with a flick of light at the leading edge.
export function script(c, str, x, y, size, p, max = 440, col = gold) {
  if (p <= 0) return
  style(c, 'pen', size)
  const w = Math.min(c.measureText(str).width, max)
  const tip = x - w * 0.5 - size * 0.16 + (w + size * 0.39) * p
  c.save()
  c.beginPath()
  c.rect(x - w * 0.5 - size * 0.38, y - size * 1.25, tip - (x - w * 0.5 - size * 0.38), size * 1.85)
  c.clip()
  c.fillStyle = col
  c.fillText(str, x, y, max)
  c.restore()
  if (p < 0.995) {
    const ty = y - size * (0.17 + 0.13 * Math.sin(p * 32))
    glow(c, tip, ty, 23, 23, '#ffa535', 0.51)
    star(c, tip, ty, 8, ivory, p)
  }
}
export function ornament(c, x, y, w = 90) {
  const g = grad(c, x - w, y, x + w, y, ['#ffc25e00', '#ffd998', '#ffc25e00'])
  c.fillStyle = g
  c.fillRect(x - w, y, w * 2, 0.87)
  star(c, x, y, 6)
  star(c, x - 12, y, 2.2)
  star(c, x + 12, y, 2.2)
}
