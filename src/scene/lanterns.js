import { lampPose } from '../story/camera.js'
import * as T from 'three'
import { random, noiseField, layout } from './math.js'

// Elliptical cross section with bunched paper above the bottom hoop. Each
// paper panel creases independently between bamboo stays.
function shell() {
  const w = 60,
    h = 26,
    geo = new T.PlaneGeometry(1, 1, w, h)
  const n = noiseField(37),
    pos = geo.attributes.position
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      const a = (i / w) * Math.PI * 2,
        t = 1 - j / h
      const rib = Math.sin(a * 6) ** 2
      const crumple = (n(9 * Math.cos(a) + t * 2, 9 * Math.sin(a) + t * 4) - 0.5) * 0.02
      const shape =
        0.302 + 0.062 * Math.sin(t * 2.5) + 0.034 * Math.sin(t ** 0.4 * Math.PI) - 0.034 * t ** 16
      const radius =
        shape + (0.009 * rib + crumple + 0.003 * Math.sin(a * 23 + t * 6)) * Math.sin(Math.PI * t) ** 0.4
      pos.setXYZ(j * (w + 1) + i, radius * Math.sin(a), t - 0.5, radius * Math.cos(a))
    }
  geo.computeVertexNormals()
  return geo
}

function ricePaper() {
  const cv = document.createElement('canvas'),
    c = cv.getContext('2d')
  cv.width = 768
  cv.height = 384
  const n = noiseField(8),
    rng = random(39)
  const im = c.createImageData(cv.width, cv.height)
  const colors = [
    [0, 202, 67, 29],
    [0.22, 245, 103, 33],
    [0.48, 255, 146, 43],
    [0.7, 255, 190, 65],
    [0.9, 255, 224, 126],
    [1, 255, 193, 65],
  ]
  for (let j = 0, p = 0; j < cv.height; j++) {
    const v = j / 383
    const k = colors.findIndex((a) => a[0] > v)
    const b = colors[k < 0 ? 5 : k],
      a = colors[k < 0 ? 4 : k - 1],
      f = (v - a[0]) / (b[0] - a[0])
    for (let i = 0; i < cv.width; i++) {
      const wrinkle = n(i * 0.05, v * 5)
      const spot = n(i * 0.32 + wrinkle * 5, j * 0.17)
      const marks =
        (rng() - 0.55) * 0.11 + (spot - 0.55) * 0.18 + (wrinkle - 0.47) * 0.13 + (spot < 0.18 ? -0.17 : 0)
      const folds = 1 - 0.12 * (i % 64 < 2) - 0.09 * Math.abs(Math.sin(i * 0.049)) ** 14
      const value = folds + marks
      for (let m = 1; m < 4; m++) im.data[p++] = (a[m] * (1 - f) + b[m] * f) * value
      im.data[p++] = 255
    }
  }
  c.putImageData(im, 0, 0)
  for (let i = 0; i < 4900; i++) {
    const x = rng() * cv.width,
      y = rng() * cv.height
    c.strokeStyle = rng() < 0.5 ? '#74341240' : '#fff1be49'
    c.lineWidth = rng() * 1.1
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 11 * (rng() - 0.5), y + 19 * (rng() - 0.5))
    c.stroke()
  }
  for (const y of [7, 369, 380]) {
    c.fillStyle = '#70260850'
    c.fillRect(0, y, cv.width, 2)
  }
  // Fine gold-ink stars and a hand-stamped heart, repeated around the shade.
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(i * 256 + 142, 155)
    c.rotate(-0.11)
    c.fillStyle = '#7b1905a6'
    c.fill(
      new Path2D(
        'M0 43 C-9 31 -49 5 -47 -18 C-46 -48 -11 -54 0 -26 C12 -56 46 -46 46 -19 C47 7 14 30 0 43',
      ),
    )
    c.restore()
  }
  for (let i = 0; i < 48; i++) {
    c.save()
    c.translate(rng() * 768, rng() * 330 + 17)
    const s = 0.3 + rng() * 0.95
    c.scale(s, s)
    c.fillStyle = '#993c154f'
    c.fill(new Path2D('M0 -12 Q1 -1 8 0 Q1 1 0 12 Q-1 1 -8 0 Q-1 -1 0 -12'))
    c.restore()
  }
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = T.RepeatWrapping
  return tex
}

export function environment(scene, renderer) {
  // Half-float panoramic radiance map. The near-horizon warm strip, moon,
  // cool skylight and lanterns all contribute to the paper and brass IBL.
  const w = 128,
    h = 64,
    pixels = new Uint16Array(w * h * 4)
  for (let j = 0, p = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / w,
        y = j / h,
        peach = Math.exp(-Math.abs(y - 0.46) * 32),
        moon = 36 * Math.exp(-1600 * ((x - 0.39) ** 2 + (y - 0.71) ** 2))
      const lamp = 7 * Math.exp(-225 * ((x - 0.7) ** 2 + (y - 0.36) ** 2))
      for (const val of [
        0.11 + peach + moon + lamp,
        0.14 + peach * 0.45 + moon * 0.86 + lamp * 0.36,
        0.37 + peach * 0.24 + moon * 0.76 + lamp * 0.06,
        1,
      ]) {
        pixels[p++] = T.DataUtils.toHalfFloat(val)
      }
    }
  const tex = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.HalfFloatType)
  tex.mapping = T.EquirectangularReflectionMapping
  tex.needsUpdate = true
  const pmrem = new T.PMREMGenerator(renderer),
    target = pmrem.fromEquirectangular(tex)
  scene.environment = target.texture
  pmrem.dispose()
  tex.dispose()
  const sun = new T.DirectionalLight(0xffddbd, 1.6)
  sun.position.set(-2, 5, 4)
  sun.castShadow = true
  const shadowSize = innerWidth < 750 ? 512 : 1024
  sun.shadow.mapSize.set(shadowSize, shadowSize)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 28 })
  sun.shadow.normalBias = 0.004
  sun.shadow.bias = -0.00035
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun)
  return () => {
    target.dispose()
    sun.shadow.dispose()
  }
}

export function makeLanterns(scene) {
  const geo = shell(),
    paper = ricePaper()
  const skin = new T.MeshStandardMaterial({
    map: paper,
    emissiveMap: paper,
    emissive: 0xffffff,
    emissiveIntensity: 1.18,
    color: 0x784225,
    side: T.DoubleSide,
    roughness: 0.94,
    metalness: 0,
    bumpMap: paper,
    bumpScale: 0.003,
  })
  const brass = new T.MeshStandardMaterial({
    color: 0x985222,
    roughness: 0.56,
    metalness: 0.58,
    emissive: 0x58200a,
  })
  const hoop = new T.TorusGeometry(0.304, 0.009, 6, 48)
  const opening = new T.CircleGeometry(0.302, 48)
  const lit = new T.MeshBasicMaterial({ color: 0xffc461, side: T.DoubleSide })
  const wick = new T.SphereGeometry(0.029, 10, 8)
  const fire = new T.MeshBasicMaterial({ color: 0xfffee7 })
  const wire = new T.CylinderGeometry(0.004, 0.004, 0.605, 6)
  const models = Array.from({ length: 8 }, () => {
    const group = new T.Group()
    const add = (g, m, rot = 0, y = 0) => {
      const mesh = new T.Mesh(g, m)
      mesh.rotation.x = rot
      mesh.position.y = y
      mesh.castShadow = m === brass || m === skin
      mesh.receiveShadow = true
      group.add(mesh)
      return mesh
    }
    add(geo, skin)
    add(hoop, brass, Math.PI / 2, -0.5)
    add(hoop, brass, Math.PI / 2, 0.498).scale.setScalar(1.01)
    add(opening, lit, Math.PI / 2, -0.493)
    add(wire, brass, 0, -0.511).rotation.z = Math.PI / 2
    const flame = add(wick, fire, 0, -0.522)
    flame.scale.y = 1.8
    scene.add(group)
    return group
  })
  // One instanced draw for the small, distant lights.
  const smallGeo = new T.CylinderGeometry(0.32, 0.28, 1, 8)
  const distant = new T.InstancedMesh(smallGeo, new T.MeshBasicMaterial({ map: paper }), 86)
  distant.frustumCulled = false
  scene.add(distant)
  const pinGeo = new T.BufferGeometry()
  const pins = new T.BufferAttribute(new Float32Array(86 * 3), 3)
  pinGeo.setAttribute('position', pins)
  const halos = new T.Points(
    pinGeo,
    new T.ShaderMaterial({
      uniforms: { unit: { value: 1 } },
      vertexShader: `
      uniform float unit;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=unit*(13.+6.*sin(float(gl_VertexID)*1.618));
      }
    `,
      fragmentShader: `
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.38,.08,.44*exp(-7.*r));
      }
    `,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  halos.frustumCulled = false
  scene.add(halos)
  const tmp = new T.Object3D(),
    rng = random(442)
  const remote = Array.from({ length: distant.count }, (_, i) => {
    const u = (i % 2 ? 1 : -1) * (0.07 + rng() * 0.445)
    const limit = 0.06 + 0.43 * Math.abs(u)
    const v = 0.745 - rng() ** 2 * limit
    return [
      0.5 + u,
      v,
      (0.003 + rng() ** 3 * 0.013) * (0.62 + (0.76 - v) * 3.1),
      (rng() - 0.5) * 0.61,
      12 + rng() * 4,
    ]
  })
  let positions, aspect
  const lights = Array.from({ length: 8 }, () => new T.Vector3())
  function move(obj, [u, v, h, roll, d], i, t, wind, lift = 0) {
    const x = u + (0.009 * Math.sin(i * 81 + t * 0.34) + (wind.x * 0.078) / d) / aspect
    const y = v + (0.011 * Math.sin(i * 61 + t * 0.42) + (wind.y * 0.05) / d) - lift
    obj.position.set((x - 0.5) * d * aspect, (0.5 - y) * d, -d)
    obj.scale.setScalar(h * d)
    obj.rotation.set(
      -0.26 + (0.5 - y) * 0.43,
      Math.PI + 0.25 * Math.sin(i * 3.1 + t * 0.17),
      roll + 0.041 * Math.sin(i + t * 0.6),
      'ZXY',
    )
    return [x, y]
  }
  function update(t, ratio, wind, lift, pixelScale, q = 0) {
    if (aspect !== ratio) {
      aspect = ratio
      positions = layout(aspect)
    }
    models.forEach((obj, i) => {
      const pos = lampPose(positions[i], i, t, q, aspect)
      const [x, y] = move(obj, pos, i, t, wind, lift * (i % 3 === 0 ? 1 : 0.72))
      lights[i].set(x, 1 - y - pos[2] * 0.29, pos[2])
    })
    remote.forEach((p, i) => {
      move(tmp, p, i, t, wind, 0.043 * Math.sin(t * 0.7 + i))
      tmp.updateMatrix()
      distant.setMatrixAt(i, tmp.matrix)
      pins.setXYZ(i, tmp.position.x, tmp.position.y, tmp.position.z)
    })
    pins.needsUpdate = true
    halos.material.uniforms.unit.value = pixelScale
    distant.instanceMatrix.needsUpdate = true
    skin.emissiveIntensity = 1.03 + 0.036 * Math.sin(t * 5) + 0.025 * Math.sin(t * 9.7)
  }
  return { lights, update, dispose: () => paper.dispose() }
}
