import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { stops, currentBeat, end, burstAt, revealStops, sceneTime } from '../src/story/cues.js'
import { climb, lampPose } from '../src/story/camera.js'
import { layout } from '../src/scene/math.js'

const data = JSON.parse(fs.readFileSync(new URL('../public/greeting.json', import.meta.url)))
test('each rocket has a separate wish and there is a local sound track', () => {
  assert.equal(data.wishes.length, 3)
  for (const str of [data.salutation, ...data.wishes, data.toast]) assert.ok(str.trim())
  assert.ok(fs.statSync(new URL('../public/midnight.mp3', import.meta.url)).size > 0)
  assert.equal(burstAt.filter((q) => q > 18 && q < 24).length, 3)
  assert.ok(burstAt.some((q) => q > 57 && q < end))
})
test('tap and arrow stops reach each print, work in reverse and end at Replay', () => {
  for (const n of [1, 2, 4, 6, 10]) {
    const list = stops(n)
    assert.equal(list[0][0], 0)
    assert.equal(list.at(-1)[0], end)
    assert.equal(list.filter(([, name]) => name.startsWith('Photograph ')).length, n)
    for (const [i, [t]] of list.entries()) {
      assert.equal(currentBeat(list, t), i)
      if (i > 0) assert.ok(list[i - 1][0] < t)
      if (i > 0) assert.equal(currentBeat(list, t - 0.005) - 1, i - 1)
      assert.equal(revealStops(n)(t), t)
    }
  }
})
test('pausing finishes the current reveal without crossing into a different wish or photo', () => {
  const finish = revealStops(4)
  assert.ok(finish(12) > 14.5 && finish(12) < 15.69)
  for (const [start, stop] of [
    [16.5, 21],
    [24.5, 26.1],
    [27, 28.7],
    [29.55, 31.1],
    [32.5, 34.5],
    [35.4, 37.6],
    [38.25, 40.6],
    [61, 65],
  ]) {
    assert.ok(finish(start) > start && finish(start) < stop)
  }
  for (let i = 0; i < 4; i++) {
    const start = 45.55 + i * 2.5
    assert.ok(finish(start + 0.5) > start + 1.5 && finish(start + 0.5) < start + 1.875)
  }
  for (const q of [0, 3, 8.38, 9, 14.9, 23.6, 25.75, 47.33, 58.6, 66]) assert.equal(finish(q), q)
})
test('shared camera path centers the lantern, lifts it out and returns to the lake', () => {
  for (const a of [320 / 720, 390 / 844, 768 / 1024, 16 / 9]) {
    const pt = layout(a)[0]
    const at = (q) => lampPose(pt, 0, 0, q, a)
    assert.deepEqual(at(0), pt)
    assert.equal(at(6.8)[0], 0.5)
    assert.ok(at(6.8)[2] > pt[2])
    assert.ok(at(9)[1] < 0)
    assert.equal(climb(15), 1)
    assert.equal(climb(60), 0)
    assert.deepEqual(at(6.8), lampPose(pt, 0, 0, 6.8, a))
  }
})

test('the two sheets keep the same background and the finale is reachable', () => {
  assert.equal(sceneTime(15), 15)
  assert.equal(sceneTime(20.85), 15)
  assert.equal(sceneTime(end), 60)
  for (let i = 1; i <= end * 100; i++) {
    assert.ok(sceneTime(i / 100) >= sceneTime((i - 1) / 100))
  }
  assert.equal(data.letter.length, 2)
  assert.equal(data.to, 'Dishaaa 🫶🏻❤️')
  assert.equal(data.salutation, 'Happy New Year babyyyy 🥳🎆✨🤍')
  assert.ok(data.letter[0].startsWith('14 months of togetherness completedddd 🥹💫'))
  assert.ok(data.letter[1].includes('everything 🤍💫'))
  assert.ok(data.finale.endsWith('to goo ✨🎆'))
  assert.equal(new Set(data.memories.map((p) => p.image)).size, 4)
  for (const { image } of data.memories) {
    assert.ok(image)
    const bytes = fs.readFileSync(new URL('../public/' + image, import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  }
})
