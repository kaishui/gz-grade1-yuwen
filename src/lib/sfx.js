// 简易合成音效（无需音频资源）
let ctx = null

function ac() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function note(freq, start, dur, gain = 0.12, type = 'sine') {
  const c = ac()
  if (!c) return
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t0 = c.currentTime + start
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

export function sfxCorrect() {
  note(660, 0, 0.16, 0.1)
  note(880, 0.09, 0.2, 0.1)
  note(1180, 0.18, 0.26, 0.08)
}

export function sfxWrong() {
  note(240, 0, 0.18, 0.1, 'triangle')
  note(170, 0.14, 0.26, 0.09, 'triangle')
}

export function sfxTap() {
  note(520, 0, 0.06, 0.05, 'sine')
}

export function sfxWin() {
  ;[523, 659, 784, 1046].forEach((f, i) => note(f, i * 0.12, 0.3, 0.09))
}

export function sfxLose() {
  ;[440, 392, 330].forEach((f, i) => note(f, i * 0.14, 0.28, 0.08, 'triangle'))
}
