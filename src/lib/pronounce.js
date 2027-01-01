// 把拼音、声母、韵母、部首转成「可直接朗读」的一年级常用字
// 中文语音直接读拼音字母会念成字母名（如 chuǎn → 吃乌俺喘），
// 所以这里统一换成对应汉字，让孩子听题目、听选项都能听懂。
import { CHARS, RADICAL_NAMES } from '../data/characters'
import { BLENDS, SHENGMU, YUNMU, ZHENGTI, SM_SOUND, ZHENGTI_SOUND, JQX_RULE } from '../data/pinyin'
import { stripTone } from './tone'

export const PY_TO_ZI = {}
BLENDS.forEach((b) => {
  if (!PY_TO_ZI[b.py]) PY_TO_ZI[b.py] = b.zi
})
CHARS.forEach((c) => {
  if (!PY_TO_ZI[c.py]) PY_TO_ZI[c.py] = c.z
})
JQX_RULE.forEach((r) => {
  if (!PY_TO_ZI[r.right]) PY_TO_ZI[r.right] = r.zi
})

export const PY_KEYS = Object.keys(PY_TO_ZI)

// 韵母的呼读音（用孩子熟悉的同音字带读）
const YUNMU_SOUND = {
  a: '啊', o: '哦', e: '鹅', i: '衣', u: '乌', ü: '鱼',
  ai: '爱', ei: '诶', ui: '威', ao: '奥', ou: '欧', iu: '优',
  ie: '耶', 'üe': '约', ue: '约', er: '儿',
  an: '安', en: '恩', in: '因', un: '温', 'ün': '晕',
  ang: '昂', eng: '鞥', ing: '英', ong: '翁',
  // 复韵母（拼读拆分时出现）
  ia: '呀', iao: '腰', ian: '烟', iang: '央', iong: '拥',
  ua: '蛙', uo: '窝', uai: '歪', uan: '弯', uang: '汪',
  üan: '冤',
}

export function saySyllable(py) {
  return PY_TO_ZI[py] || py || ''
}

// 任意拼音符号 → 可朗读汉字
export function saySymbol(v) {
  if (!v) return ''
  if (ZHENGTI.includes(v)) return ZHENGTI_SOUND[v] || saySyllable(v)
  if (SHENGMU.includes(v)) return SM_SOUND[v] || v
  if (YUNMU.includes(v) || YUNMU_SOUND[v]) return YUNMU_SOUND[v] || v
  const base = stripTone(v)
  if (YUNMU.includes(base) || YUNMU_SOUND[base]) return YUNMU_SOUND[base]
  if (RADICAL_NAMES[v]) return RADICAL_NAMES[v]
  return saySyllable(v)
}

export function sayRadical(rd) {
  return RADICAL_NAMES[rd] || rd
}
