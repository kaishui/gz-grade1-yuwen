// 语音朗读：优先使用中文（普通话）语音，支持一次朗读多段内容
let voice = null
let ready = false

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
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  voice = pickVoice()
  ready = true
  window.speechSynthesis.onvoiceschanged = () => {
    voice = pickVoice()
  }
}

export function speak(input) {
  const parts = (Array.isArray(input) ? input : [input]).filter((t) => t && String(t).trim())
  if (!parts.length || typeof window === 'undefined' || !window.speechSynthesis) return
  if (!ready) initSpeech()
  const synth = window.speechSynthesis
  try {
    synth.cancel()
    const v = voice || pickVoice()
    parts.forEach((text) => {
      const u = new SpeechSynthesisUtterance(String(text))
      u.lang = 'zh-CN'
      u.rate = 0.72
      u.pitch = 1.1
      u.volume = 1
      if (v) u.voice = v
      synth.speak(u)
    })
  } catch {
    /* 静默失败，不影响游戏 */
  }
}

export function stopSpeak() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* ignore */
    }
  }
}
