// All layers have reproducible seeds so the skyline survives chapter changes.
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export const clamp = (t, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, t))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (t) => t * t * (3 - 2 * t)

export function noiseField(seed) {
  const r = random(seed)
  const field = Float32Array.from({ length: 65536 }, r)
  function at(x, y) {
    return field[(x & 255) | ((y & 255) << 8)]
  }
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      a = smooth(x - i),
      b = smooth(y - j)
    return mix(mix(at(i, j), at(i + 1, j), a), mix(at(i, j + 1), at(i + 1, j + 1), a), b)
  }
}

export const horizon = 0.765
export function layout(aspect) {
  const phone = aspect <= 1
  // x, y, projected height / screen height, roll, camera distance.
  const portrait = [
    [0.085, 0.31, 0.094, 0.21, 6],
    [0.927, 0.573, 0.087, -0.18, 6.4],
    [0.837, 0.185, 0.047, -0.17, 9],
    [0.16, 0.646, 0.036, 0.16, 9],
    [0.266, 0.12, 0.024, 0.18, 10],
    [0.078, 0.548, 0.018, -0.2, 11],
    [0.821, 0.681, 0.022, 0.16, 10],
    [0.94, 0.351, 0.024, 0.22, 10],
  ]
  const wide = [
    [0.146, 0.366, 0.15, 0.23, 6],
    [0.852, 0.524, 0.122, -0.19, 6.4],
    [0.782, 0.235, 0.064, -0.16, 9],
    [0.276, 0.611, 0.05, 0.14, 9],
    [0.305, 0.17, 0.04, -0.19, 10],
    [0.067, 0.57, 0.047, 0.18, 11],
    [0.722, 0.63, 0.033, 0.18, 10],
    [0.949, 0.308, 0.038, 0.21, 10],
  ]
  const chosen = phone ? portrait : wide
  return chosen.map(([x, y, h, roll, z]) => [x, y, Math.min(h, aspect * 0.172), roll, z])
}
