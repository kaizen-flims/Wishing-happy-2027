import { random, clamp } from '../scene/math.js'
import { glow } from '../scene/landscape.js'
import { group, grad, oval, path, star, text, heart, surface, TAU, unit } from './ink.js'

function paper(w, h) {
  const tex = surface(w * 2, h * 2),
    c = tex.getContext('2d')
  const r = random(427)
  c.fillStyle = grad(c, 0, 0, w * 2, h * 2, ['#fbdcb0', '#fff4dd', '#ffe9c7', '#fff3df', '#f0d19c'])
  c.fillRect(0, 0, 2 * w, 2 * h)
  for (let i = 0; i < w * h * 0.58; i++) {
    c.fillStyle = r() < 0.58 ? '#a748190b' : '#ffffff6a'
    c.fillRect(r() * w * 2, r() * h * 2, 1 + r() * 3, r() * 2)
  }
  return tex
}
const stationery = new Map()
export function letter(c, w, h) {
  const id = w + '-' + h
  if (!stationery.has(id)) stationery.set(id, paper(w, h))
  c.save()
  c.shadowColor = '#090016a6'
  c.shadowOffsetY = 10
  c.shadowBlur = 29
  c.drawImage(stationery.get(id), -w / 2, -h / 2, w, h)
  c.restore()
  c.lineWidth = 0.76
  c.strokeStyle = '#b684477e'
  c.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) star(c, i * (w / 2 - 10), j * (h / 2 - 10), 5, '#ba884c')
}
export function envelope(c, open) {
  const paper = grad(c, -160, -90, 130, 130, ['#ac3a5b', '#8e284e', '#5c1738'])
  c.save()
  c.shadowColor = '#08031ecc'
  c.shadowBlur = 22
  c.fillStyle = paper
  c.fillRect(-151, -85, 302, 170)
  c.restore()
  path(c, 'M-151 -85 L0 18 L151 -85L151 85L-151 85Z', '#421229')
  path(c, 'M-151 -85L-12 12L-151 85Z M151 -85L12 12L151 85Z', paper, '#d97782')
  path(c, 'M-151 85L0 -21L151 85Z', grad(c, 0, -21, 0, 85, ['#d8777c', '#a23b57']), '#ffc38c')
  c.save()
  c.translate(0, -85)
  c.scale(1, Math.cos(open * Math.PI))
  path(c, 'M-151 0L0 105L151 0Z', grad(c, 0, 0, 0, 105, ['#dc8084', '#9f3154']), '#f8bd86', 1.4)
  c.restore()
  if (open < 0.46) {
    group(c, 0, 10, 1, 0, 1 - unit(open, 0, 0.25))
    const r = random(37)
    c.beginPath()
    for (let j = 0; j <= 72; j++) {
      const a = (j * TAU) / 72,
        rr = 25 + r() * 2.4
      c.lineTo(rr * Math.cos(a), rr * Math.sin(a))
    }
    c.fillStyle = grad(c, -10, -15, 23, 29, ['#fff0bb', '#b36a31', '#e6a746', '#85411d'])
    c.fill()
    oval(c, 0, 0, 21, 21, '#763419')
    oval(c, 0, 0, 19, 19, '#e9a853')
    heart(c, 0, 1, 22, '#90451e')
    heart(c, 0, 0, 21, '#ffe0a0')
    c.restore()
  }
}
// Small folded-paper rockets. Each wrapper is cylindrical with clipped
// foil bands, an embossed emblem, a bamboo spine and an incandescent fuse.
export function rocket(c, i, t, burning = false, tube = false) {
  const colors = [
    ['#260d4e', '#9354bc', '#52277e', '#1b123f'],
    ['#5a112c', '#fa6a81', '#ba2c5d', '#500c38'],
    ['#121f54', '#5e8ad4', '#354f9d', '#131443'],
  ]
  const foil = grad(c, -27, 0, 27, 0, ['#945124', '#ffde89', '#fff6c5', '#edac47', '#8a4218'])
  const paper = grad(c, -22, 0, 22, 0, colors[i % 3])
  if (!tube) {
    c.fillStyle = grad(c, -3, 0, 3, 0, ['#c07f3c', '#ffe4aa', '#7a431c'])
    c.fillRect(-3, 44, 6, 107)
    for (let j = 0; j < 9; j++) path(c, 'M-3 ' + (52 + j * 10) + 'l6 7v4l-6 -7z', '#982653')
    path(c, 'M-31 -46L0 -101L31 -46Z', paper, '#f5b168', 1)
    path(c, 'M-13 -46L0 -101L5 -46Z', '#ffe59944')
    star(c, -4, -63, 6, '#ffdda1')
  }
  c.save()
  c.beginPath()
  c.roundRect(-22, -47, 44, 99, 4)
  c.clip()
  c.fillStyle = paper
  c.fillRect(-22, -48, 44, 100)
  if (i === 2 || tube) {
    for (let j = -3; j <= 4; j++) path(c, 'M-24 ' + (j * 21 + 6) + 'l48 -24v8l-48 24Z', foil)
  } else {
    for (let j = -1; j < 2; j++) star(c, 0, j * 27, j === 0 ? 16 : 6, foil, 0)
    for (let j = 0; j < 14; j++) star(c, j % 2 ? -15 : 15, j * 6 - 37, 1.45, foil)
  }
  c.restore()
  c.fillStyle = foil
  c.fillRect(-23, -48, 46, 8)
  c.fillRect(-23, 42, 46, 9)
  oval(c, 0, 51, 23, 3, '#984c24')
  if (tube) oval(c, 0, -47, 22, 5, '#34162e')
  path(c, 'M9 51 Q18 66 8 79', null, '#ffd683', 2.4)
  if (burning) {
    glow(c, 8, 79, 29, 29, '#ff7620', 0.9)
    for (let j = 0; j < 17; j++) {
      const a = j * 41,
        d = (t * 101 + j * 23) % 27
      star(c, 8 + d * Math.sin(a), 79 + d * Math.cos(a), 1.2 + (j % 3), '#ffe479', t)
    }
    star(c, 8, 79, 11, '#fff7dc', t)
  }
}
export function bow(c, x, y) {
  group(c, x, y)
  for (const side of [1, -1]) {
    c.save()
    c.scale(side, 1)
    const foil = grad(c, 0, -18, 27, 17, ['#ad6427', '#fff2ae', '#efb256', '#b77232'])
    path(c, 'M0 0C20 -36 54 -20 28 -4Q21 1 0 0', foil)
    path(c, 'M4 0C29 -17 39 -9 28 -4Q21 1 4 0', '#98401f')
    path(c, 'M1 0Q23 7 29 27L20 23L18 30Q11 10 1 0', foil)
    c.restore()
  }
  oval(c, 0, 0, 9, 7, '#ffe3a2')
  c.restore()
}
export function cocoa(c, t, i) {
  const hue =
    i === 1
      ? ['#6d1d44', '#c14e6d', '#e78686', '#98284f', '#541a35']
      : ['#243b55', '#568698', '#97bcbc', '#34566d', '#1d2941']
  for (let j = 0; j < 3; j++) {
    const k = (t * 0.72 + j / 3) % 1
    c.save()
    c.globalAlpha *= 0.5 * Math.sin(k * Math.PI)
    path(
      c,
      'M' + (j * 24 - 24) + ' -35 q-24 -28 1 -53 t4 -57',
      null,
      grad(c, 0, -35, 0, -149, ['#fffef04a', '#fffef0cc', '#fffef000']),
      3,
    )
    c.restore()
  }
  c.save()
  c.scale(-i, 1)
  path(c, 'M-48 -18 C-108 -54 -103 41 -40 27', null, hue[0], 15)
  path(c, 'M-48 -20 C-108 -56 -103 39 -40 25', null, hue[2], 7)
  c.restore()
  path(c, 'M-61 -38Q-60 38 -38 49Q0 64 38 49Q60 38 61 -38Z', grad(c, -61, 0, 61, 0, hue))
  oval(c, 0, -38, 61, 16, '#ffdfb4')
  oval(c, 0, -38, 57, 13, '#411f25')
  oval(c, 1, -36, 54, 10, '#87442b')
  for (let j = 0; j < 6; j++) {
    const x = Math.sin(j * 3.7) * 39
    oval(c, x, -41 + Math.cos(j) * 5, 7, 4, '#fff4de')
  }
  heart(c, 0, 8, 42, '#ffc87d')
  heart(c, -1, 6, 38, '#ffeacc')
  path(c, 'M-40 46Q0 60 40 46', null, '#ffd795', 2)
}
export function print(c, photo, i, image, developed) {
  c.save()
  c.shadowColor = '#10071bcc'
  c.shadowBlur = 23
  c.shadowOffsetY = 8
  c.fillStyle = '#fff9ed'
  c.fillRect(-142, -169, 284, 338)
  c.restore()
  c.save()
  c.beginPath()
  c.rect(-129, -155, 258, 258)
  c.clip()
  c.fillStyle = grad(c, -130, -155, 129, 103, ['#a9a9a9', '#cacaca', '#acacac'])
  c.fillRect(-129, -155, 258, 258)
  if (image?.width) {
    const w = image.naturalWidth || image.width,
      h = image.naturalHeight || image.height
    const d = Math.min(w, h)
    c.drawImage(image, (w - d) / 2, (h - d) / 2, d, d, -129, -155, 258, 258)
  } else {
    path(c, 'M-21 -48h42v30h-42z M-21 -22l11 -12 8 8 8 -12 15 16', null, '#777777', 1.6)
    oval(c, -10, -40, 2.8, 2.8, '#777777')
    text(c, 'Photo ' + String(i + 1).padStart(2, '0'), 0, 7, 14, 'label', '#535353')
  }
  c.fillStyle = 'rgba(39,29,43,' + 0.96 * (1 - developed) + ')'
  c.fillRect(-130, -156, 260, 260)
  c.restore()
  text(c, photo.caption, 0, 146, 30, 'italic', '#422333', 248)
}
