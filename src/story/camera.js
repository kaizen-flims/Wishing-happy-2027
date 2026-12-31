import { mix } from '../scene/math.js'
import { ease, windowed } from './ink.js'

export const climb = (q) => ease(q, 3.5, 5) * (1 - ease(q, 51.6, 3.6))
// Positions are projected heights and normalized screen coordinates. The
// Canvas and Three.js paths share the same blocking, including reverse scroll.
export function lampPose([u, v, h, roll, d], i, t, q, aspect) {
  const near = windowed(q, 3.6, 9.2, 1.92)
  const travel = climb(q)
  if (i === 0) {
    const approach = ease(q, 3.4, 2.11),
      rise = ease(q, 7.12, 1.72)
    const height = Math.min(0.369, aspect * 0.66)
    return [
      mix(u, 0.5, approach) + Math.sin(t * 0.87) * 0.009 * near,
      mix(v, 0.471, approach) - 0.76 * rise + Math.sin(t * 1.38) * 0.011 * near,
      mix(h, height, approach) * (1 - 0.62 * rise),
      mix(roll, -0.055, approach) + 0.067 * Math.sin(t * 0.89) * near,
      d,
    ]
  }
  const drift = travel * (0.054 + 0.03 * (i % 4))
  return [
    u + Math.sign(u - 0.5) * 0.11 * travel,
    v - drift - 0.046 * ease(q, 0, 6),
    h * (1 - 0.43 * travel),
    roll,
    d,
  ]
}
