import * as T from 'three'
import { makeLanterns, environment } from './lanterns.js'
import { random } from './math.js'

function mist(scene, lights, small) {
  const quad = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2, 2))
  quad.instanceCount = lights.length
  const fog = new T.Mesh(
    quad,
    new T.ShaderMaterial({
      uniforms: { lights: { value: lights }, time: { value: 0 }, aspect: { value: 1 } },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float aspect;
      uniform vec3 lights[8];
      varying vec2 delta;
      void main(){
        vec3 lamp=lights[gl_InstanceID];
        delta=position.xy*2.5;
        vec2 xy=lamp.xy+delta*lamp.z/vec2(aspect,1.);
        gl_Position=vec4(xy*2.-1.,0.,1.);
      }
    `,
      fragmentShader: `
      varying vec2 delta;
      uniform float time;
      void main() {
          float d2=dot(delta,delta);
          if(d2>6.25)discard;
          float density=.64+.09*sin(delta.x*3.+sin(delta.y*4.+time*.7)+time*.34);
          float scatter=0.;
          // In local light volumes, march along the viewing ray from the near
          // side to the far side of the illuminated mist. Accumulate extinction.
          float transmission=1.;
          float stride=4./float(STEPS);
          for(int j=0;j<STEPS;j++){
            float z=-2.+(float(j)+.5)*stride;
            float rho=density*(.19+.055*sin(z*2.8+delta.y*5.+time));
            float light=1./(.14+d2+z*z);
            scatter+=transmission*light*light*rho*stride*.129;
            transmission*=exp(-rho*stride);
          }
          scatter+=.078*exp(-d2*1.22);
          scatter*=1.-smoothstep(4.,6.25,d2);
        gl_FragColor=vec4(1.,.45,.11,clamp(scatter*1.28,0.,.92));
      }
    `,
      defines: { STEPS: small ? 6 : 10 },
    }),
  )
  fog.frustumCulled = false
  fog.renderOrder = 4
  scene.add(fog)
  return (t, a) => {
    fog.material.uniforms.time.value = t
    fog.material.uniforms.aspect.value = a
  }
}

function embers(scene) {
  const geo = new T.BufferGeometry(),
    r = random(5)
  geo.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 430 * 3 }, r), 3))
  const points = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
      uniforms: { time: { value: 0 }, scale: { value: 1 } },
      vertexShader: `
      uniform float time,scale;
      varying float pulse;
      void main(){
        float s=position.z;
        vec2 xy=position.xy;
        xy.y=fract(xy.y+time*(.003+s*.014));
        xy.x+=.013*sin(time*.41+position.y*27.);
        pulse=(.55+.45*sin(s*62.+time*(.6+s*1.7)))*(.38+.62*s);
        pulse*=.47+smoothstep(.15,.39,abs(xy.x-.5));
        gl_Position=vec4(xy*2.-1.,0.,1.);
        gl_PointSize=(2.+pow(s,5.)*13.)*scale;
      }`,
      fragmentShader: `
      varying float pulse;
      void main(){
        float d=distance(gl_PointCoord,vec2(.5));
        float a=exp(-d*7.)+1.-smoothstep(.035,.155,d);
        gl_FragColor=vec4(1.,.64,.26,a*pulse);
      }`,
    }),
  )
  points.frustumCulled = false
  points.renderOrder = 6
  scene.add(points)
  return (t, k) => {
    points.material.uniforms.time.value = t
    points.material.uniforms.scale.value = k
  }
}

// Reuse six buffers. Time, gravity, drag, tails and individual spark fade
// are evaluated in the vertex shader, with light reflected separately on the lake.
function fireworks(scene, small) {
  const r = random(2027),
    n = small ? 105 : 184,
    count = small ? 10 : 16
  const seeds = [],
    timing = []
  for (let i = 0; i < n; i++) {
    const angle = i * 2.3999632,
      z = 1 - 2 * r(),
      radial = Math.sqrt(1 - z * z) * (0.58 + r() * 0.55)
    const vx = Math.sin(angle) * radial,
      vy = Math.cos(angle) * radial,
      seed = r()
    for (let j = 0; j < count; j++) {
      seeds.push(vx, vy, seed)
      timing.push(j / count)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  geo.setAttribute('trail', new T.Float32BufferAttribute(timing, 1))
  const bursts = Array.from({ length: 6 }, () => {
    const b = new T.Points(
      geo,
      new T.ShaderMaterial({
        uniforms: {
          age: { value: 99 },
          center: { value: new T.Vector2() },
          tint: { value: new T.Color() },
          aspect: { value: 1 },
          scale: { value: 1 },
          radius: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: T.AdditiveBlending,
        vertexShader: `
        uniform float age,scale,radius,aspect;
        uniform vec2 center;
        attribute float trail;
        varying float a;
        void main() {
          float t=max(0.,age-trail*min(.24,age));
          vec2 vel=position.xy*radius;
          vec2 p=vel*(1.-exp(-t*2.7));
          p.y-=.067*t*t;
          p.x+=.003*sin(position.z*123.+t*6.)*t;
          vec2 xy=center+p/vec2(aspect,1.);
          float twinkle=.79+.21*cos(t*20.+position.z*95.);
          a=1.45*twinkle*(1.-trail)*(1.-smoothstep(.27+position.z*.3,1.05+position.z*1.16,age));
          a*=smoothstep(.235,.28,xy.y);
          gl_Position=vec4(xy*2.-1.,0.,1.);
          gl_PointSize=max(1.,(2.1+position.z*4.4)*(1.-trail*.65)*scale);
        }`,
        fragmentShader: `
        varying float a;
        uniform vec3 tint;
        void main(){
          float d=length(gl_PointCoord-.5);
          gl_FragColor=vec4(tint+.58*exp(-10.*d),a*(1.-smoothstep(.03,.49,d)));
        }`,
      }),
    )
    b.visible = false
    b.renderOrder = 5
    b.frustumCulled = false
    scene.add(b)
    return b
  })
  let index = 0
  return {
    shoot(x, y, color, radius, t) {
      const b = bursts[index++ % bursts.length]
      b.visible = true
      b.userData.start = t
      const u = b.material.uniforms
      u.center.value.set(x, 1 - y)
      u.tint.value.set(color)
      u.radius.value = radius
    },
    update(t, a, k) {
      for (const b of bursts)
        if (b.visible) {
          const u = b.material.uniforms
          u.age.value = t - b.userData.start
          u.aspect.value = a
          u.scale.value = k
          b.visible = u.age.value >= 0 && u.age.value < 2.3
        }
    },
  }
}

export function startGPU(canvas, ctx) {
  const small = innerWidth < 800 || (navigator.hardwareConcurrency || 4) <= 4
  const renderer = new T.WebGLRenderer({
    canvas,
    context: ctx,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera((2 * Math.atan(0.5) * 180) / Math.PI, 1, 0.1, 32)
  const env = environment(scene, renderer)
  const lamps = makeLanterns(scene),
    fog = mist(scene, lamps.lights, small)
  const motes = embers(scene),
    fireworksFX = fireworks(scene, small)
  let lastShadow = -1
  return {
    size(w, h) {
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      lastShadow = -1
    },
    draw(t, wind, lift, q = 0) {
      lamps.update(t, cam.aspect, wind, lift, canvas.height / 860, q)
      fog(t, cam.aspect)
      const k = canvas.height / 860
      motes(t, k)
      fireworksFX.update(t, cam.aspect, Math.max(k, 0.75))
      if (t < lastShadow || t - lastShadow > 0.16) {
        renderer.shadowMap.needsUpdate = true
        lastShadow = t
      }
      renderer.render(scene, cam)
    },
    shoot: fireworksFX.shoot,
    dispose() {
      lamps.dispose()
      env()
      const used = new Set()
      scene.traverse((o) => {
        if (o.geometry) used.add(o.geometry)
        if (o.material) used.add(o.material)
        if (o.isInstancedMesh) used.add(o)
      })
      used.forEach((item) => item.dispose())
      renderer.dispose()
    },
  }
}
