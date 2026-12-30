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
const RADICAL_POOL = [...new Set(POOL.map((c) => c.rd))]

const INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w']

function splitSyllable(py) {
  const base = stripTone(py)
  for (const s of INITIALS) {
    if (base.startsWith(s)) return { sm: s, rest: base.slice(s.length) }
  }
  return { sm: '', rest: base }
}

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
function pinyinDecoys(py, n = 3) {
  const base = stripTone(py)
  const { sm } = splitSyllable(py)
  const tone = toneNumber(py)
  const conf = CONFUSE_SM[sm] || []
  const scored = PY_KEYS.filter((k) => k !== py)
    .map((k) => {
      const s = splitSyllable(k).sm
      let score = 0
      if (stripTone(k) === base) score += 100 // 同音节，不同声调
      if (conf.includes(s)) score += 45 // 易混声母
      if (s === sm) score += 30 // 同声母
      if (toneNumber(k) === tone) score += 10
      return { k, score }
    })
    .filter((x) => x.score >= 40)
    .sort((a, b) => b.score - a.score)
  const top = scored.slice(0, 12)
  return sample(top, n).map((x) => x.k)
}

/* ---------------- 拼音乐园 ---------------- */

function qClassify() {
  const groups = [
    { cls: '声母', items: SHENGMU },
    { cls: '韵母', items: YUNMU },
    { cls: '整体认读音节', items: ZHENGTI },
  ]
  const g = one(groups)
  const py = one(g.items)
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
    options: shuffle(groups.map((x) => ({ v: x.cls, say: x.cls }))),
    answer: g.cls,
    hint: hintMap[g.cls],
    signature: `cls|${py}`,
  }
}

function qInitial() {
  const b = one(BLENDS)
  const options = mkOptions(b.sm, smDecoys(b.sm, 3), saySymbol).map((o) => ({
    ...o,
    s: SM_SOUND[o.v] ? `读如「${SM_SOUND[o.v]}」` : '',
  }))
  return {
    tag: '找声母',
    layout: 'pinyin',
    head: b.py,
    prompt: '这个音节的声母是哪个？',
    spoken: ['听一听', saySyllable(b.py), '这个音节最前面的音是什么？选出它的声母。'],
    options,
    answer: b.sm,
    hint: `${b.py} = ${b.sm} + ${b.ym}，最前面那个就是声母。`,
    signature: `sm|${b.py}`,
  }
}

function qFinal() {
  const pool = BLENDS.filter((b) => YUNMU.includes(stripTone(b.ym)))
  const b = one(pool)
  const ym = stripTone(b.ym)
  const decoys = sample(YUNMU.filter((y) => y !== ym), 3)
  return {
    tag: '找韵母',
    layout: 'pinyin',
    head: b.py,
    prompt: '这个音节的韵母是哪个？',
    spoken: ['听一听', saySyllable(b.py), '声母后面的音是什么？选出它的韵母。'],
    options: mkOptions(ym, decoys, saySymbol),
    answer: ym,
    hint: `${b.py} = ${b.sm} + ${b.ym}，声母后面的部分就是韵母 ${ym}。`,
    signature: `ym|${b.py}`,
  }
}

function qZhengtiren() {
  const correct = one(ZHENGTI)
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

function qJqx() {
  const r = one(JQX_RULE)
  return {
    tag: '小ü的规则',
    layout: 'blend',
    sm: r.sm,
    ym: `ü${r.ym.slice(1)}`,
    prompt: 'j q x 和 ü 相拼，两点要去掉。拼出来是？',
    spoken: [
      `小${saySymbol('ü')}见到${saySymbol('j')}、${saySymbol('q')}、${saySymbol('x')}，两点要擦掉。`,
      '听一听', saySymbol(r.sm), '和', saySymbol(r.ym), '拼起来，是哪一个？',
    ],
    options: mkOptions(r.right, r.wrong, saySyllable),
    answer: r.right,
    hint: `ü 遇到 j q x，擦掉眼泪笑嘻嘻：${r.sm} + ${r.ym} = ${r.right}（读作「${r.zi}」）。`,
    signature: `jqx|${r.sm}${r.ym}`,
  }
}

/* ---------------- 整体拼读 ---------------- */

function qBlend() {
  const b = one(BLENDS)
  return {
    tag: '拼一拼',
    layout: 'blend',
    sm: b.sm,
    ym: b.ym,
    prompt: '把声母和韵母连起来，拼成音节。',
    spoken: [
      '听一听', saySymbol(b.sm), '和', saySymbol(stripTone(b.ym)),
      '把它们连起来快快读，选出正确的音节。',
    ],
    options: mkOptions(b.py, pinyinDecoys(b.py, 3), saySyllable),
    answer: b.py,
    speak: b.zi,
    hint: `${b.sm} + ${b.ym} = ${b.py}，就是「${b.zi}」的读音（${b.ci}）。`,
    signature: `blend|${b.py}`,
  }
}

function qTone() {
  const pool = BLENDS.filter((b) => toneNumber(b.py) > 0)
  const b = one(pool)
  const names = ['第一声', '第二声', '第三声', '第四声']
  return {
    tag: '认声调',
    layout: 'pinyin',
    head: b.py,
    prompt: '这个音节是第几声？',
    spoken: [
      '听一听', saySyllable(b.py), '这是第几声？',
      '第一声平平的，第二声往上扬，第三声拐个弯，第四声往下降。',
    ],
    options: names.map((v) => ({ v, say: v })),
    answer: names[toneNumber(b.py) - 1],
    speak: b.zi,
    hint: `${b.py} 的声调符号是第 ${toneNumber(b.py)} 声，读作「${b.zi}」。`,
    signature: `tone|${b.py}`,
  }
}

/* ---------------- 识字闯关 ---------------- */

function qChar2Pinyin() {
  const c = one(POOL.filter((x) => toneNumber(x.py) > 0))
  return {
    tag: '读准字音',
    layout: 'char',
    head: c.z,
    prompt: '这个字读什么？',
    spoken: ['听一听', c.z, '这个字读什么？选出正确的拼音。'],
    options: mkOptions(c.py, pinyinDecoys(c.py, 3), saySyllable),
    answer: c.py,
    speak: c.ci,
    hint: `${c.z} 读 ${c.py}，可以组词「${c.ci}」。`,
    signature: `c2p|${c.z}`,
  }
}

function qPinyin2Char() {
  const c = one(POOL)
  const others = POOL.filter((x) => x.z !== c.z && x.py !== c.py)
  const sm = splitSyllable(c.py).sm
  const sameSm = others.filter((x) => splitSyllable(x.py).sm === sm)
  const pickFrom = sameSm.length >= 3 ? sameSm : others
  const chars = sample(pickFrom, 3).map((x) => x.z)
  return {
    tag: '看拼音识字',
    layout: 'pinyin',
    head: c.py,
    prompt: '这个拼音是哪个字？',
    spoken: ['听一听', saySyllable(c.py), '这个读音是哪个字？'],
    options: mkOptions(c.z, chars),
    answer: c.z,
    speak: c.ci,
    hint: `${c.py} 是「${c.z}」，组词「${c.ci}」。`,
    signature: `p2c|${c.z}`,
  }
}

function qListen() {
  const c = one(POOL.filter((x) => x.ci && x.ci !== x.z))
  const others = POOL.filter((x) => x.z !== c.z && x.py !== c.py)
  return {
    tag: '听音选字',
    layout: 'listen',
    head: '🔊',
    prompt: '听一听，这是哪个字？',
    spoken: ['听一听，词语里是哪一个字？', c.ci],
    speak: c.ci,
    options: mkOptions(c.z, sample(others, 3).map((x) => x.z)),
    answer: c.z,
    hint: `刚才读的是「${c.ci}」，第一个字是「${c.z}」。`,
    signature: `listen|${c.z}`,
  }
}

/* ---------------- 偏旁部首 ---------------- */

function qChar2Radical() {
  const c = one(POOL)
  const others = RADICAL_POOL.filter((r) => r !== c.rd)
  return {
    tag: '找部首',
    layout: 'char',
    head: c.z,
    prompt: '这个字的部首是什么？',
    spoken: ['听一听', c.z, '这个字的部首是什么？'],
    options: shuffle([c.rd, ...sample(others, 3)]).map((v) => ({
      v,
      say: sayRadical(v),
      s: RADICAL_NAMES[v] || '',
    })),
    answer: c.rd,
    hint: `「${c.z}」的部首是「${c.rd}」，也就是${RADICAL_NAMES[c.rd] || '这个偏旁'}。`,
    signature: `c2r|${c.z}`,
  }
}

function qRadical2Char() {
  const c = one(POOL)
  const others = POOL.filter((x) => x.rd !== c.rd && x.z !== c.z)
  return {
    tag: '部首找字',
    layout: 'radical',
    head: c.rd,
    sub: RADICAL_NAMES[c.rd] || '',
    prompt: '哪个字的部首是它？',
    spoken: ['听一听', sayRadical(c.rd), '哪个字的部首是它？'],
    options: mkOptions(c.z, sample(others, 3).map((x) => x.z)),
    answer: c.z,
    hint: `「${c.z}」的部首是「${c.rd}」（${RADICAL_NAMES[c.rd] || ''}）。`,
    signature: `r2c|${c.rd}|${c.z}`,
  }
}

function qRadicalMean() {
  const m = one(RADICAL_MEANING)
  return {
    tag: '部首的意思',
    layout: 'radical',
    head: m.rd,
    sub: m.name,
    prompt: '这个部首，通常和什么有关？',
    spoken: ['听一听', sayRadical(m.rd), '这个部首，通常和什么有关？'],
    options: mkOptions(m.mean, m.wrong),
    answer: m.mean,
    hint: `带「${m.rd}」的字，大多${m.mean}。`,
    signature: `rm|${m.rd}`,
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
  while (list.length < count && guard < 600) {
    guard += 1
    const q = one(builders)()
    if (!q || used.has(q.signature)) continue
    if (q.options.length < 3) continue
    used.add(q.signature)
    list.push(q)
  }
  return list
}
