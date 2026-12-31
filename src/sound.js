// Music and foley start on a user gesture. One filtered noise buffer drives lake wash,
// paper rustles and distant firework reports. No microphone or remote files.
export function soundscape() {
  const music = new Audio('./midnight.mp3')
  music.preload = 'none'
  music.loop = true
  music.volume = 0.72
  let ac,
    noise,
    bus,
    enabled = false
  function layer(type, hz, q, level, duration, delay = 0, loop = false) {
    if (!ac) return
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      amp = ac.createGain()
    src.buffer = noise
    src.loop = loop
    filter.type = type
    filter.frequency.value = hz
    filter.Q.value = q
    const t = ac.currentTime + delay
    amp.gain.value = level
    if (!loop) {
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.exponentialRampToValueAtTime(level, t + 0.025)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    }
    src.connect(filter).connect(amp).connect(bus)
    src.start(t, loop ? 0 : Math.random() * 3)
    if (!loop) src.stop(t + duration)
    return amp
  }
  function start() {
    ac = new AudioContext()
    noise = ac.createBuffer(2, ac.sampleRate * 7, ac.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = noise.getChannelData(ch)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    bus = ac.createGain()
    bus.gain.value = 0
    bus.connect(ac.destination)
    for (const [f, speed, vol] of [
      [390, 0.125, 0.072],
      [1320, 0.19, 0.025],
      [220, 0.094, 0.095],
    ]) {
      const shore = layer('lowpass', f, 0.76, vol, 0, 0, true)
      const osc = ac.createOscillator(),
        level = ac.createGain()
      osc.frequency.value = speed
      level.gain.value = vol * 0.75
      osc.connect(level).connect(shore.gain)
      osc.start()
    }
  }
  return {
    visible(visible) {
      if (!enabled) return
      if (visible) {
        music.play().catch(() => {})
        ac?.resume()
      } else {
        music.pause()
        ac?.suspend()
      }
    },
    toggle() {
      if (!ac) start()
      enabled = !enabled
      if (enabled) {
        ac.resume()
        music.play().catch(() => {})
      } else music.pause()
      bus.gain.setTargetAtTime(enabled ? 0.54 : 0, ac.currentTime, 0.09)
      return enabled
    },
    paper() {
      if (enabled) {
        layer('bandpass', 1570, 0.6, 0.1, 0.43)
        layer('bandpass', 820, 0.48, 0.08, 0.33, 0.07)
      }
    },
    boom() {
      if (!enabled) return
      layer('lowpass', 125, 1.8, 0.8, 1.5, 0.2)
      layer('bandpass', 265, 0.5, 0.19, 0.82, 0.25)
      for (let j = 0; j < 14; j++) layer('highpass', 3300, 1, 0.018, 0.064, 0.37 + Math.random() * 0.71)
    },
    close() {
      music.pause()
      ac?.close()
    },
  }
}
