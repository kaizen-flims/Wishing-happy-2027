// The extra six scroll units turn the second sheet while the camera holds.
// Ambient motion runs independently, even when both pages are still.
export const end = 66
export const sceneTime = (q) => (q <= 15 ? q : Math.max(15, q - 6))
export const beats = [
  [0, 'Happy New Year'],
  [6.8, 'Lantern'],
  [14.85, 'Letter, page one'],
  [20.85, 'Letter, page two'],
  [23.32, 'Three wishes'],
  [25.36, 'First wish'],
  [27.94, 'Second wish'],
  [30.52, 'Third wish'],
  [33.65, 'First promise'],
  [36.75, 'Second promise'],
  [39.6, 'Third promise'],
  [44.26, 'A toast'],
  [47, 'Photographs'],
  [58.4, 'All my wishes'],
  [66, 'Midnight'],
]
export function stops(count) {
  return beats.flatMap((pair) =>
    pair[1] === 'Photographs'
      ? Array.from({ length: count }, (_, i) => [
          45.55 + ((i + 0.62) * 10) / count,
          'Photograph ' + (i + 1),
        ])
      : [pair],
  )
}
export function currentBeat(list, time) {
  let i = 0
  while (i + 1 < list.length && time >= (list[i][0] + list[i + 1][0]) / 2) i++
  return i
}
// Firework cues in camera time.
export const burstAt = [8.85, 18.43, 20.98, 23.53, 26.14, 36.51, 53.64, 55.3, 57.73]

// Finish a partly written message without scrolling the document or initiating
// the next chapter. Reverse input releases the hold.
export function revealStops(count) {
  const windows = [
    [4.68, 6.25],
    [10.3, 14.75],
    [16.02, 20.75],
    [22.42, 23.27],
    [24.29, 25.16],
    [26.84, 27.71],
    [29.39, 30.26],
    [32.21, 33.5],
    [35.12, 36.47],
    [38.03, 39.44],
    [42.55, 44.21],
    [55.64, 58.39],
    [59.45, 64.18],
  ]
  for (let i = 0; i < count; i++) {
    const start = 45.55 + (10 * i) / count
    windows.push([start + 0.65 / count, start + 6.1 / count])
  }
  return (q) => windows.find(([a, b]) => q >= a && q < b)?.[1] ?? q
}
