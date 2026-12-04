// 拼音声调工具：拆声调 / 加声调 / 取声调数字

const TONE_CHARS = {
  a: ['ā', 'á', 'ǎ', 'à'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  v: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
}

const TONED = {}
Object.keys(TONE_CHARS).forEach((base) => {
  TONE_CHARS[base].forEach((ch, i) => {
    TONED[ch] = { base: base === 'v' ? 'ü' : base, tone: i + 1 }
  })
})

const MARK_RE = /[āáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]/

export function stripTone(py) {
  return (py || '')
    .split('')
    .map((ch) => (TONED[ch] ? TONED[ch].base : ch))
    .join('')
}

export function toneNumber(py) {
  for (const ch of py || '') {
    if (TONED[ch]) return TONED[ch].tone
  }
  return 0 // 轻声
}

const TONE_NAME = ['轻声', '第一声', '第二声', '第三声', '第四声']

export function toneName(py) {
  return TONE_NAME[toneNumber(py)]
}

// 按标调规则加声调：a o e 优先，iu 标在 u，ui 标在 i，其余标最后一个元音
export function applyTone(base, tone) {
  if (!tone) return base
  const pick = (vowel) => {
    const chars = TONE_CHARS[vowel === 'ü' ? 'v' : vowel]
    return chars ? chars[tone - 1] : vowel
  }
  if (base.includes('a')) return base.replace('a', pick('a'))
  if (base.includes('o')) return base.replace('o', pick('o'))
  if (base.includes('e')) return base.replace('e', pick('e'))
  if (base.includes('iu')) return base.replace('iu', `i${pick('u')}`)
  if (base.includes('ui')) return base.replace('ui', `${pick('i')}u`)
  const last = Math.max(base.lastIndexOf('i'), base.lastIndexOf('u'), base.lastIndexOf('ü'))
  if (last >= 0) {
    return base.slice(0, last) + pick(base[last]) + base.slice(last + 1)
  }
  return base
}

export function hasToneMark(py) {
  return MARK_RE.test(py || '')
}

// 生成同一个音节的其他声调写法
export function otherTones(py) {
  const base = stripTone(py)
  const cur = toneNumber(py)
  const list = []
  for (let t = 1; t <= 4; t += 1) {
    if (t !== cur) list.push(applyTone(base, t))
  }
  return list
}
