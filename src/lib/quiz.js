import { CHARS, RADICAL_NAMES, RADICAL_MEANING } from '../data/characters'
import {
  SHENGMU, YUNMU, ZHENGTI, CONFUSE_SM, BLENDS, JQX_RULE, SM_SOUND,
} from '../data/pinyin'
import { stripTone, toneNumber } from './tone'
import { PY_KEYS, saySyllable, saySymbol, sayRadical } from './pronounce'

export const MODES = [
  {
    id: 'pinyin',
    name: '拼音乐园',
    emoji: '🎵',
    desc: '声母 · 韵母 · 整体认读',
    color: 'blue',
    tip: '分清楚声母、韵母和整体认读音节',
  },
  {
    id: 'blend',
    name: '整体拼读',
    emoji: '🧩',
    desc: '声母 + 韵母 = 音节',
    color: 'green',
    tip: '把声母和韵母连起来，一口读成音节',
  },
  {
    id: 'chars',
    name: '识字闯关',
    emoji: '🀄',
    desc: '看拼音认字 · 听音选字',
    color: 'red',
    tip: '读准字音，认清字形',
  },
  {
    id: 'radical',
    name: '偏旁部首',
    emoji: '🧱',
    desc: '找部首 · 懂偏旁',
    color: 'purple',
    tip: '部首帮我们记住字的样子和意思',
  },
]

// 刷题模式按四类内容统计进度
export const DRILL_CATS = [
  { id: 'zi', name: '识字', emoji: '🀄' },
  { id: 'py', name: '拼音', emoji: '🎵' },
  { id: 'pd', name: '拼读', emoji: '🧩' },
  { id: 'bz', name: '部首', emoji: '🧱' },
]

const rnd = (n) => Math.floor(Math.random() * n)
const one = (arr) => arr[rnd(arr.length)]

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = rnd(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const sample = (arr, n) => shuffle(arr).slice(0, n)

// 去重后的识字表
const POOL = []
const seen = new Set()
CHARS.forEach((c) => {
  if (!seen.has(c.z)) {
    seen.add(c.z)
    POOL.push(c)
  }
})
const CHAR_MAP = new Map(POOL.map((c) => [c.z, c]))
const RADICAL_POOL = [...new Set(POOL.filter((c) => c.rd).map((c) => c.rd))]
const RADICAL_CHARS = POOL.filter((c) => c.rd)

const INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w']

// 韵母总表（含复韵母），用于「找韵母」的选项和拼读拆分校验
const FINAL_LIST = [
  ...YUNMU,
  'ia', 'iao', 'ian', 'iang', 'iong', 'ua', 'uo', 'uai', 'uan', 'uang', 'ue',
]
const FINAL_SET = new Set(FINAL_LIST)

function splitSyllable(py) {
  const base = stripTone(py)
  for (const s of INITIALS) {
    if (base.startsWith(s)) return { sm: s, rest: base.slice(s.length) }
  }
  return { sm: '', rest: base }
}

// 把「字」的读音拆成可拼读的声母 + 韵母（不满足拼读规则时返回 null）
function blendOf(c) {
  const base = stripTone(c.py)
  if (ZHENGTI.includes(base)) return null
  const { sm, rest } = splitSyllable(c.py)
  if (!sm || sm === 'y' || sm === 'w') return null
  // j q x 后面的 u 其实是 ü，单独用「小 ü 的规则」考，不放进普通拼读
  if ('jqx'.includes(sm) && rest.startsWith('u')) return null
  if (!FINAL_SET.has(rest)) return null
  return { sm, ym: c.py.slice(sm.length), py: c.py, zi: c.z, ci: c.ci }
}

// 按「不带调音节」分组的拼读练习表：一个人教版音节一组，组内是不同声调的字
function buildBlendGroups() {
  const groups = new Map()
  const add = (b) => {
    const base = stripTone(b.py)
    if (!groups.has(base)) groups.set(base, [])
    const list = groups.get(base)
    if (!list.some((x) => x.py === b.py)) list.push(b)
  }
  BLENDS.forEach(add)
  POOL.forEach((c) => {
    const b = blendOf(c)
    if (b) add(b)
  })
  return groups
}

const BLEND_GROUPS = buildBlendGroups()
const BLEND_BASES = [...BLEND_GROUPS.keys()]
const BLEND_LIST = [...BLEND_GROUPS.values()].flat()

const SYMBOL_GROUPS = [
  { cls: '声母', items: SHENGMU },
  { cls: '韵母', items: YUNMU },
  { cls: '整体认读音节', items: ZHENGTI },
]
const ALL_SYMBOLS = SYMBOL_GROUPS.flatMap((g) => g.items)

function mkOptions(correct, decoys, sayFn = (v) => v) {
  const used = new Set([correct])
  const out = [{ v: correct, say: sayFn(correct) }]
  decoys.forEach((d) => {
    if (d && !used.has(d)) {
      used.add(d)
      out.push({ v: d, say: sayFn(d) })
    }
  })
  return shuffle(out)
}

// 只在「有代表汉字」的音节里挑干扰项，保证读题目时每一个选项都能读准
// （j q x + ü 规则里的 ju / que / xuan… 是不带调的写法，不能当拼音选项）
const JQX_PLAIN = new Set(JQX_RULE.map((r) => r.right))
const DECOY_POOL = PY_KEYS.filter((k) => !JQX_PLAIN.has(k))

function pinyinDecoys(py, n = 3) {
  const base = stripTone(py)
  const { sm } = splitSyllable(py)
  const tone = toneNumber(py)
  const conf = CONFUSE_SM[sm] || []
  const pool = JQX_PLAIN.has(py) ? PY_KEYS : DECOY_POOL
  const scored = pool.filter((k) => k !== py)
    .map((k) => {
      const s = splitSyllable(k).sm
      let score = 0
      if (stripTone(k) === base) score += 100 // 同音节，不同声调
      if (conf.includes(s)) score += 45 // 易混声母
      if (s === sm) score += 30 // 同声母
      if (toneNumber(k) === tone) score += 10
      return { k, score }
    })
    .sort((a, b) => b.score - a.score)
  const picked = []
  const used = new Set([py])
  scored.filter((x) => x.score >= 40).slice(0, 14).forEach((x) => {
    if (picked.length < n) {
      picked.push(x.k)
      used.add(x.k)
    }
  })
  // 兜底：候选不够时随机补足，保证任何音节都能出满 4 个选项
  if (picked.length < n) {
    shuffle(pool).forEach((k) => {
      if (picked.length < n && !used.has(k)) {
        picked.push(k)
        used.add(k)
      }
    })
  }
  return picked
}

/* ---------------- 拼音乐园 ---------------- */

function qClassify(sym) {
  const py = sym || one(ALL_SYMBOLS)
  const g = SYMBOL_GROUPS.find((x) => x.items.includes(py)) || SYMBOL_GROUPS[0]
  const say = saySymbol(py)
  const hintMap = {
    声母: `「${py}」是声母，读得又轻又短。`,
    韵母: `「${py}」是韵母，读的时候声音响亮。`,
    整体认读音节: `「${py}」是整体认读音节，要整个记住，不能拆开拼。`,
  }
  return {
    tag: '分分类',
    layout: 'pinyin',
    head: py,
    prompt: `「${py}」属于哪一类？`,
    spoken: ['听一听', say, '这个拼音属于哪一类？'],
    options: shuffle(SYMBOL_GROUPS.map((x) => ({ v: x.cls, say: x.cls }))),
    answer: g.cls,
    hint: hintMap[g.cls],
    signature: `cls|${py}`,
  }
}

function qInitial(b) {
  const target = b || one(BLEND_LIST)
  const options = mkOptions(target.sm, smDecoys(target.sm, 3), saySymbol).map((o) => ({
    ...o,
    s: SM_SOUND[o.v] ? `读如「${SM_SOUND[o.v]}」` : '',
  }))
  return {
    tag: '找声母',
    layout: 'pinyin',
    head: target.py,
    prompt: '这个音节的声母是哪个？',
    spoken: ['听一听', saySyllable(target.py), '这个音节最前面的音是什么？选出它的声母。'],
    options,
    answer: target.sm,
    hint: `${target.py} = ${target.sm} + ${target.ym}，最前面那个就是声母。`,
    signature: `sm|${target.py}`,
  }
}

function qFinal(b) {
  let target = b
  if (!target) {
    const pool = BLEND_LIST.filter((x) => YUNMU.includes(stripTone(x.ym)))
    target = one(pool)
  }
  const ym = stripTone(target.ym)
  const decoys = sample(FINAL_LIST.filter((y) => y !== ym), 3)
  return {
    tag: '找韵母',
    layout: 'pinyin',
    head: target.py,
    prompt: '这个音节的韵母是哪个？',
    spoken: ['听一听', saySyllable(target.py), '声母后面的音是什么？选出它的韵母。'],
    options: mkOptions(ym, decoys, saySymbol),
    answer: ym,
    hint: `${target.py} = ${target.sm} + ${target.ym}，声母后面的部分就是韵母 ${ym}。`,
    signature: `ym|${target.py}`,
  }
}

function qZhengtiren(target) {
  const correct = target || one(ZHENGTI)
  const bad = [...SHENGMU, ...YUNMU].filter((x) => !ZHENGTI.includes(x))
  return {
    tag: '整体认读',
    layout: 'text',
    head: '',
    prompt: '下面哪个是整体认读音节？',
    spoken: ['听一听，下面哪一个，要整个读出来，不用拼？'],
    options: mkOptions(correct, sample(bad, 3), saySymbol),
    answer: correct,
    hint: `${correct} 是整体认读音节，要整个读出来，不用拼。`,
    signature: `ztr|${correct}`,
  }
}

function qJqx(r) {
  const target = r || one(JQX_RULE)
  return {
    tag: '小ü的规则',
    layout: 'blend',
    sm: target.sm,
    ym: `ü${target.ym.slice(1)}`,
    prompt: 'j q x 和 ü 相拼，两点要去掉。拼出来是？',
    spoken: [
      `小${saySymbol('ü')}见到${saySymbol('j')}、${saySymbol('q')}、${saySymbol('x')}，两点要擦掉。`,
      '听一听', saySymbol(target.sm), '和', saySymbol(target.ym), '拼起来，是哪一个？',
    ],
    options: mkOptions(target.right, target.wrong, saySyllable),
    answer: target.right,
    hint: `ü 遇到 j q x，擦掉眼泪笑嘻嘻：${target.sm} + ${target.ym} = ${target.right}（读作「${target.zi}」）。`,
    signature: `jqx|${target.sm}${target.ym}`,
  }
}

/* ---------------- 整体拼读 ---------------- */

function qBlend(b) {
  const target = b || one(BLEND_LIST)
  return {
    tag: '拼一拼',
    layout: 'blend',
    sm: target.sm,
    ym: target.ym,
    prompt: '把声母和韵母连起来，拼成音节。',
    spoken: [
      '听一听', saySymbol(target.sm), '和', saySymbol(stripTone(target.ym)),
      '把它们连起来快快读，选出正确的音节。',
    ],
    options: mkOptions(target.py, pinyinDecoys(target.py, 3), saySyllable),
    answer: target.py,
    speak: target.zi,
    hint: `${target.sm} + ${target.ym} = ${target.py}，就是「${target.zi}」的读音（${target.ci}）。`,
    signature: `blend|${target.py}`,
  }
}

function qTone(b) {
  let target = b
  if (!target) {
    const pool = BLEND_LIST.filter((x) => toneNumber(x.py) > 0)
    target = one(pool)
  }
  if (toneNumber(target.py) === 0) return null
  const names = ['第一声', '第二声', '第三声', '第四声']
  return {
    tag: '认声调',
    layout: 'pinyin',
    head: target.py,
    prompt: '这个音节是第几声？',
    spoken: [
      '听一听', saySyllable(target.py), '这是第几声？',
      '第一声平平的，第二声往上扬，第三声拐个弯，第四声往下降。',
    ],
    options: names.map((v) => ({ v, say: v })),
    answer: names[toneNumber(target.py) - 1],
    speak: target.zi,
    hint: `${target.py} 的声调符号是第 ${toneNumber(target.py)} 声，读作「${target.zi}」。`,
    signature: `tone|${target.py}`,
  }
}

/* ---------------- 识字闯关 ---------------- */

function qChar2Pinyin(c) {
  let target = c
  if (!target) target = one(POOL.filter((x) => toneNumber(x.py) > 0))
  if (!target || toneNumber(target.py) === 0) return null
  return {
    tag: '读准字音',
    layout: 'char',
    head: target.z,
    prompt: '这个字读什么？',
    spoken: ['听一听', target.z, '这个字读什么？选出正确的拼音。'],
    options: mkOptions(target.py, pinyinDecoys(target.py, 3), saySyllable),
    answer: target.py,
    speak: target.ci,
    hint: `${target.z} 读 ${target.py}，可以组词「${target.ci}」。`,
    signature: `c2p|${target.z}`,
  }
}

function qPinyin2Char(c) {
  const target = c || one(POOL)
  const others = POOL.filter((x) => x.z !== target.z && x.py !== target.py)
  const sm = splitSyllable(target.py).sm
  const sameSm = others.filter((x) => splitSyllable(x.py).sm === sm)
  const pickFrom = sameSm.length >= 3 ? sameSm : others
  const chars = sample(pickFrom, 3).map((x) => x.z)
  return {
    tag: '看拼音识字',
    layout: 'pinyin',
    head: target.py,
    prompt: '这个拼音是哪个字？',
    spoken: ['听一听', saySyllable(target.py), '这个读音是哪个字？'],
    options: mkOptions(target.z, chars),
    answer: target.z,
    speak: target.ci,
    hint: `${target.py} 是「${target.z}」，组词「${target.ci}」。`,
    signature: `p2c|${target.z}`,
  }
}

function qListen(c) {
  const target = c || one(POOL.filter((x) => x.ci && x.ci !== x.z))
  if (!target || !target.ci) return null
  // 干扰项不能出现在词语里，避免出现两个都对
  const others = POOL.filter(
    (x) => x.z !== target.z && x.py !== target.py && !target.ci.includes(x.z),
  )
  return {
    tag: '听音选字',
    layout: 'listen',
    head: '🔊',
    prompt: '听一听，这是哪个字？',
    spoken: ['听一听，词语里是哪一个字？', target.ci],
    speak: target.ci,
    options: mkOptions(target.z, sample(others, 3).map((x) => x.z)),
    answer: target.z,
    hint: `刚才读的是「${target.ci}」，里面有「${target.z}」。`,
    signature: `listen|${target.z}`,
  }
}

/* ---------------- 偏旁部首 ---------------- */

function qChar2Radical(c) {
  const target = c || one(POOL)
  if (!target || !target.rd) return null
  const others = RADICAL_POOL.filter((r) => r !== target.rd)
  return {
    tag: '找部首',
    layout: 'char',
    head: target.z,
    prompt: '这个字的部首是什么？',
    spoken: ['听一听', target.z, '这个字的部首是什么？'],
    options: shuffle([target.rd, ...sample(others, 3)]).map((v) => ({
      v,
      say: sayRadical(v),
      s: RADICAL_NAMES[v] || '',
    })),
    answer: target.rd,
    hint: `「${target.z}」的部首是「${target.rd}」，也就是${RADICAL_NAMES[target.rd] || '这个偏旁'}。`,
    signature: `c2r|${target.z}`,
  }
}

function qRadical2Char(c) {
  const target = c || one(RADICAL_CHARS)
  if (!target || !target.rd) return null
  const others = RADICAL_CHARS.filter((x) => x.rd !== target.rd && x.z !== target.z)
  return {
    tag: '部首找字',
    layout: 'radical',
    head: target.rd,
    sub: RADICAL_NAMES[target.rd] || '',
    prompt: '哪个字的部首是它？',
    spoken: ['听一听', sayRadical(target.rd), '哪个字的部首是它？'],
    options: mkOptions(target.z, sample(others, 3).map((x) => x.z)),
    answer: target.z,
    hint: `「${target.z}」的部首是「${target.rd}」（${RADICAL_NAMES[target.rd] || ''}）。`,
    signature: `r2c|${target.rd}|${target.z}`,
  }
}

function qRadicalMean(m) {
  const target = m || one(RADICAL_MEANING)
  return {
    tag: '部首的意思',
    layout: 'radical',
    head: target.rd,
    sub: target.name,
    prompt: '这个部首，通常和什么有关？',
    spoken: ['听一听', sayRadical(target.rd), '这个部首，通常和什么有关？'],
    options: mkOptions(target.mean, target.wrong),
    answer: target.mean,
    hint: `带「${target.rd}」的字，大多${target.mean}。`,
    signature: `rm|${target.rd}`,
  }
}

function smDecoys(sm, n = 3) {
  const list = [...(CONFUSE_SM[sm] || []), ...sample(SHENGMU.filter((s) => s !== sm), 4)]
  return [...new Set(list)].slice(0, n)
}

const BUILDERS = {
  pinyin: [qClassify, qClassify, qInitial, qFinal, qZhengtiren, qJqx],
  blend: [qBlend, qBlend, qBlend, qTone],
  chars: [qChar2Pinyin, qChar2Pinyin, qPinyin2Char, qListen],
  radical: [qChar2Radical, qChar2Radical, qRadical2Char, qRadicalMean],
}

export function buildRound(mode, count = 10) {
  const builders = BUILDERS[mode] || BUILDERS.pinyin
  const list = []
  const used = new Set()
  let guard = 0
  while (list.length < count && guard < 800) {
    guard += 1
    const q = one(builders)()
    if (!q || used.has(q.signature)) continue
    if (q.options.length < 3) continue
    used.add(q.signature)
    list.push(q)
  }
  return list
}

/* ---------------- 刷题模式：全量内容条目 ---------------- */

// 每一条内容只出现一个 id，用于记录掌握程度与覆盖率
const JQX_BY_ID = new Map(JQX_RULE.map((r) => [`j:${r.sm}${r.ym}`, r]))
const MEAN_BY_RD = new Map(RADICAL_MEANING.map((m) => [m.rd, m]))

const DRILL_ITEMS = [
  ...POOL.map((c) => ({ id: `z:${c.z}`, cat: 'zi', bk: c.bk })),
  ...ALL_SYMBOLS.map((s) => ({ id: `p:${s}`, cat: 'py' })),
  ...JQX_RULE.map((r) => ({ id: `j:${r.sm}${r.ym}`, cat: 'py' })),
  ...BLEND_BASES.map((b) => ({ id: `b:${b}`, cat: 'pd' })),
  ...RADICAL_MEANING.map((m) => ({ id: `r:${m.rd}`, cat: 'bz' })),
]

export const DRILL_TOTAL = DRILL_ITEMS.length

export function drillItems() {
  return DRILL_ITEMS
}

// 每个条目可能出的题型（tag 用于同一轮错题重练时换一种问法）
function charVariants(c, excludeTag) {
  const list = []
  if (toneNumber(c.py) > 0) list.push({ tag: '读准字音', w: 3, make: () => qChar2Pinyin(c) })
  list.push({ tag: '看拼音识字', w: 2, make: () => qPinyin2Char(c) })
  if (c.ci) list.push({ tag: '听音选字', w: 2, make: () => qListen(c) })
  if (c.rd) {
    list.push({ tag: '找部首', w: 2, make: () => qChar2Radical(c) })
    list.push({ tag: '部首找字', w: 2, make: () => qRadical2Char(c) })
  }
  const avail = excludeTag ? list.filter((x) => x.tag !== excludeTag) : list
  return avail.length ? avail : list
}

function weightedPick(list) {
  const total = list.reduce((s, x) => s + x.w, 0)
  let r = Math.random() * total
  for (const x of list) {
    r -= x.w
    if (r <= 0) return x
  }
  return list[list.length - 1]
}

function blendVariants(group, excludeTag) {
  const list = []
  if (!excludeTag || excludeTag !== '拼一拼') {
    list.push({ tag: '拼一拼', w: 5, make: () => qBlend(one(group)) })
  }
  const toned = group.filter((b) => toneNumber(b.py) > 0)
  if (toned.length && (!excludeTag || excludeTag !== '认声调')) {
    list.push({ tag: '认声调', w: 3, make: () => qTone(one(toned)) })
  }
  if (!excludeTag || excludeTag !== '找声母') {
    list.push({ tag: '找声母', w: 2, make: () => qInitial(one(group)) })
  }
  const simple = group.filter((b) => YUNMU.includes(stripTone(b.ym)))
  if (simple.length && (!excludeTag || excludeTag !== '找韵母')) {
    list.push({ tag: '找韵母', w: 2, make: () => qFinal(one(simple)) })
  }
  const avail = excludeTag ? list.filter((x) => x.tag !== excludeTag) : list
  return avail.length ? avail : list
}

// 根据条目 id 出一题；excludeTag 用于错题重练时换一种问法
export function buildDrillQuestion(itemId, excludeTag) {
  const sep = itemId.indexOf(':')
  const kind = itemId.slice(0, sep)
  const key = itemId.slice(sep + 1)

  if (kind === 'z') {
    const c = CHAR_MAP.get(key)
    if (!c) return null
    const q = weightedPick(charVariants(c, excludeTag)).make()
    return q && q.options.length >= 3 ? { ...q, itemId } : null
  }
  if (kind === 'b') {
    const group = BLEND_GROUPS.get(key)
    if (!group) return null
    const q = weightedPick(blendVariants(group, excludeTag)).make()
    return q && q.options.length >= 3 ? { ...q, itemId } : null
  }
  if (kind === 'p') {
    const q = qClassify(key)
    return { ...q, itemId }
  }
  if (kind === 'j') {
    const r = JQX_BY_ID.get(itemId)
    if (!r) return null
    return { ...qJqx(r), itemId }
  }
  if (kind === 'r') {
    const m = MEAN_BY_RD.get(key)
    if (!m) return null
    return { ...qRadicalMean(m), itemId }
  }
  return null
}

// 穷举所有可能用到的朗读文本，供生成语音素材使用
export function collectSpeechTexts() {
  const texts = new Set(['选项一', '选项二', '选项三', '选项四'])
  const add = (q) => {
    if (!q) return
    ;(q.spoken || []).forEach((s) => texts.add(s))
    q.options.forEach((o) => {
      if (o.say) texts.add(o.say)
    })
    if (q.speak) texts.add(q.speak)
  }
  POOL.forEach((c) => {
    add(qChar2Pinyin(c))
    add(qPinyin2Char(c))
    add(qListen(c))
    add(qChar2Radical(c))
    add(qRadical2Char(c))
  })
  ALL_SYMBOLS.forEach((s) => add(qClassify(s)))
  ZHENGTI.forEach((z) => add(qZhengtiren(z)))
  JQX_RULE.forEach((r) => add(qJqx(r)))
  BLEND_LIST.forEach((b) => {
    add(qBlend(b))
    add(qTone(b))
    add(qInitial(b))
    if (YUNMU.includes(stripTone(b.ym))) add(qFinal(b))
  })
  RADICAL_MEANING.forEach((m) => add(qRadicalMean(m)))
  // 易混干扰项可能用到的读音
  PY_KEYS.forEach((k) => texts.add(saySyllable(k)))
  ALL_SYMBOLS.forEach((s) => texts.add(saySymbol(s)))
  FINAL_LIST.forEach((s) => texts.add(saySymbol(s)))
  RADICAL_POOL.forEach((r) => texts.add(sayRadical(r)))
  return [...texts].filter(Boolean).sort()
}
