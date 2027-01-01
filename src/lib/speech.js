// 语音朗读：优先播放预生成的神经网络人声（自然、免接口），
// 音频缺失或加载失败时自动回退到浏览器自带中文语音。
let voice = null
let ready = false
let manifestPromise = null
let session = 0
let currentAudio = null

const base = import.meta.env.BASE_URL || '/'
const assetUrl = (name) => `${base}audio/${name}`

function pickVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null
  const voices = window.speechSynthesis.getVoices() || []
  const zh = voices.filter((v) => /^zh/i.test(v.lang) || /Chinese|Mandarin|普通话|中文/i.test(v.name))
  return (
    zh.find((v) => /zh[-_]CN/i.test(v.lang) && /Ting|Tingting|婷婷|Mei|Xiaoxiao/i.test(v.name)) ||
    zh.find((v) => /zh[-_]CN/i.test(v.lang)) ||
    zh[0] ||
    null
  )
}

export function initSpeech() {
  if (typeof window === 'undefined') return
  voice = pickVoice()
  ready = true
  window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
    voice = pickVoice()
  })
  if (!manifestPromise) {
    manifestPromise = fetch(assetUrl('manifest.json'))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
  }
}

function fallbackSpeak(parts) {
  const synth = window.speechSynthesis
  if (!synth || !parts.length) return
  try {
    synth.cancel()
    parts.forEach((text) => {
      const u = new SpeechSynthesisUtterance(String(text))
      u.lang = 'zh-CN'
      u.rate = 0.72
      u.pitch = 1.1
      u.volume = 1
      if (voice) u.voice = voice
      synth.speak(u)
    })
  } catch {
    /* 静默失败，不影响游戏 */
  }
}

const CLIP_TIMEOUT = 12000

function playClip(url) {
  return new Promise((resolve, reject) => {
    const a = new Audio(url)
    currentAudio = a
    // 网络卡顿时音频可能既不播放完也不报错，超时后放弃人声、走系统朗读兜底
    const timer = setTimeout(() => {
      if (currentAudio === a) currentAudio = null
      reject(new Error('audio timeout'))
    }, CLIP_TIMEOUT)
    const done = (fn, arg) => {
      clearTimeout(timer)
      if (currentAudio === a) currentAudio = null
      fn(arg)
    }
    a.onended = () => done(resolve)
    a.onerror = () => done(reject, new Error('audio load failed'))
    a.play().catch((e) => done(reject, e))
  })
}

function stopAudio() {
  if (currentAudio) {
    currentAudio.onended = null
    currentAudio.onerror = null
    currentAudio.pause()
    currentAudio.removeAttribute('src')
    currentAudio.load()
    currentAudio = null
  }
}

// iOS Safari 需要在用户手势里先解锁音频播放，之后才能自动朗读
let unlocked = false
export function unlockAudio() {
  if (unlocked || typeof window === 'undefined') return
  unlocked = true
  try {
    const a = new Audio(
      'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
    )
    a.volume = 0
    a.play().catch(() => {
      unlocked = false
    })
  } catch {
    unlocked = false
  }
}

export function speak(input) {
  const parts = (Array.isArray(input) ? input : [input]).filter((t) => t && String(t).trim())
  if (!parts.length || typeof window === 'undefined') return
  if (!ready) initSpeech()
  session += 1
  const my = session
  stopAudio()

  ;(async () => {
    const manifest = manifestPromise ? await manifestPromise : null
    if (my !== session) return
    if (manifest && parts.every((p) => manifest[p])) {
      let played = false
      for (const p of parts) {
        if (my !== session) return
        try {
          await playClip(assetUrl(manifest[p]))
          played = true
        } catch {
          break
        }
      }
      if (played && my === session) return
    }
    fallbackSpeak(parts)
  })()
}

export function stopSpeak() {
  session += 1
  stopAudio()
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* ignore */
    }
  }
}
