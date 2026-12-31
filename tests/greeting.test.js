import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { horizon, layout, noiseField, random } from '../src/scene/math.js'

const data = JSON.parse(fs.readFileSync(new URL('../public/greeting.json', import.meta.url), 'utf8'))
test('every chapter has its required content', () => {
  for (const value of [data.from, data.to, data.finale, ...data.letter]) assert.ok(value.trim())
  assert.match(data.year, /^\d{4}$/)
  assert.ok(data.letter.length)
  assert.equal(data.promises.length, 3)
  for (const wish of data.promises) assert.ok(wish.title.trim() && wish.text.trim())
  assert.ok(data.memories.length)
})
test('photo slots carry captions, alt text and either local pictures or grey placeholders', () => {
  for (const photo of data.memories) {
    assert.ok(photo.caption.trim())
    assert.ok(photo.alt.trim())
    if (photo.image === '') continue
    assert.match(photo.image, /^(?:\.\/)?photos\/[\w.-]+\.(?:jpe?g|png|webp|avif)$/i)
    assert.ok(fs.existsSync(new URL('../public/' + photo.image, import.meta.url)), photo.image)
  }
})
test('the eight near lights stay above the lake at phone, tablet and desktop sizes', () => {
  for (const aspect of [320 / 568, 393 / 852, 430 / 932, 768 / 1024, 1, 1.25, 16 / 9, 844 / 390]) {
    const items = layout(aspect)
    assert.equal(items.length, 8)
    for (const [x, y, h, roll, d] of items) {
      assert.ok(x > 0 && x < 1 && y > 0 && h > 0 && Math.abs(roll) < 0.4 && d > 0)
      assert.ok(y + h * 0.56 < horizon)
      assert.ok(h / aspect < 0.18)
    }
  }
})
test('paper and terrain noise are repeatable and continuous across lattice cells', () => {
  const a = random(2027),
    b = random(2027)
  const f = noiseField(102)
  for (let j = 0; j < 100; j++) {
    assert.equal(a(), b())
    const v = f(-j * 0.91, j * 0.13)
    assert.ok(v >= 0 && v <= 1)
    assert.ok(Math.abs(f(j - 0.00001, 2.3) - f(j + 0.00001, 2.3)) < 0.0001)
  }
})
