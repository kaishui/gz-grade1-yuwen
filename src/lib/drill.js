// 刷题模式：覆盖全部一年级内容，按掌握程度安排复习
// - 没学过的内容优先出现，保证「所有内容都做一次」
// - 答错过的内容（还没练稳）优先重来；答对升级，间隔变长
// - 已经掌握（3 级）的内容要隔 15 轮才复习一次，而且每轮最多占 1 题，避免会的重复刷
import { DRILL_CATS, drillItems, DRILL_TOTAL } from './quiz'

export const ROUND_SIZE = 10
export const MAX_LEVEL = 2

// 答完后的间隔（单位：轮），下标是新等级：0 刚错、1 刚学、2 已学会（连续答对两次）
const GAP = [1, 2, 8]

const URGENT_CAP = 3 // 一轮里「错过的薄弱题」最多占 3 题
const REVIEW_SLOTS = 2 // 每轮给「到期复习」的题量

export function createDrill() {
  return { v: 1, r: 0, items: {} }
}

// 兼容旧版本存档：没有 drill 字段时返回全新的刷题记录
export function ensureDrill(progress) {
  const d = progress && progress.drill
  if (d && d.v === 1 && d.items && typeof d.items === 'object') return d
  return createDrill()
}

function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const ITEM_LIST = drillItems()
const ORDER = new Map(ITEM_LIST.map((it) => [it.id, hashStr(it.id)]))

// 统计：整体与四类内容的覆盖 / 掌握情况
export function drillStats(drill) {
  const state = (drill && drill.items) || {}
  const byCat = {}
  DRILL_CATS.forEach((c) => {
    byCat[c.id] = { id: c.id, name: c.name, emoji: c.emoji, total: 0, seen: 0, mastered: 0 }
  })
  let seen = 0
  let mastered = 0
  ITEM_LIST.forEach((it) => {
    const cat = byCat[it.cat]
    cat.total += 1
    const st = state[it.id]
    if (st) {
      cat.seen += 1
      seen += 1
      if (st[0] >= MAX_LEVEL) {
        cat.mastered += 1
        mastered += 1
      }
    }
  })
  return { total: DRILL_TOTAL, seen, mastered, byCat: DRILL_CATS.map((c) => byCat[c.id]) }
}

// 选出一轮的题目条目：错题优先 → 新内容 → 到期复习；四类内容按覆盖率均衡轮转
export function pickDrillItems(drill, n = ROUND_SIZE) {
  const state = (drill && drill.items) || {}
  const nextRound = ((drill && drill.r) || 0) + 1
  const catInfo = {}
  DRILL_CATS.forEach((c) => {
    catInfo[c.id] = { total: 0, seen: 0 }
  })

  const urgent = {} // 答错过、还没练稳（等级 < 2）
  const fresh = {} // 从没练过
  const review = {} // 到期复习
  const later = {} // 还没到期，实在没题时才用

  ITEM_LIST.forEach((it) => {
    const ci = catInfo[it.cat]
    ci.total += 1
    const st = state[it.id]
    if (!st) {
      ;(fresh[it.cat] || (fresh[it.cat] = [])).push(it)
      return
    }
    ci.seen += 1
    const [level, , , bad, due] = st
    if (bad > 0 && level < 2) {
      ;(urgent[it.cat] || (urgent[it.cat] = [])).push(it)
    } else if (due <= nextRound) {
      ;(review[it.cat] || (review[it.cat] = [])).push(it)
    } else {
      ;(later[it.cat] || (later[it.cat] = [])).push(it)
    }
  })

  const byOrder = (a, b) => ORDER.get(a.id) - ORDER.get(b.id)
  Object.values(fresh).forEach((list) => list.sort(byOrder))
  Object.values(urgent).forEach((list) =>
    list.sort((a, b) => {
      const sa = state[a.id]
      const sb = state[b.id]
      return sa[0] - sb[0] || sb[3] - sa[3] || sa[4] - sb[4] || byOrder(a, b)
    }),
  )
  Object.values(review).forEach((list) =>
    list.sort((a, b) => state[a.id][0] - state[b.id][0] || state[a.id][4] - state[b.id][4] || byOrder(a, b)),
  )
  Object.values(later).forEach((list) =>
    list.sort((a, b) => state[a.id][4] - state[b.id][4] || byOrder(a, b)),
  )

  const picks = []
  const picked = new Set()

  // 从某类池子里取最多 cap 题，每次挑「已学比例最低」的类别，保证四类内容齐头并进
  const take = (bucket, cap) => {
    let left = Math.min(cap, n - picks.length)
    while (left > 0) {
      let bestCat = null
      let bestRatio = Infinity
      for (const c of DRILL_CATS) {
        const list = bucket[c.id]
        if (!list || !list.length) continue
        const info = catInfo[c.id]
        const ratio = info.total ? info.seen / info.total : 1
        if (ratio < bestRatio - 1e-9) {
          bestRatio = ratio
          bestCat = c.id
        }
      }
      if (!bestCat) break
      const item = bucket[bestCat].shift()
      picks.push(item.id)
      picked.add(item.id)
      catInfo[bestCat].seen += 1
      left -= 1
    }
  }

  // 1) 错过的薄弱题最多 3 题
  take(urgent, URGENT_CAP)
  // 2) 给到期复习留 2 个位置（已学会的内容隔 8 轮才回来一次，且最多占 2 题）
  if (picks.length < n) take(review, REVIEW_SLOTS)
  // 3) 剩下全部给新内容，让「所有内容都做一次」尽快推进
  take(fresh, n - picks.length)
  // 4) 新内容练完了，用到期复习填满
  take(review, n - picks.length)
  // 5) 还差的话：更多薄弱题，再不行拿还没到期的题垫上
  take(urgent, n - picks.length)
  take(later, n - picks.length)

  // 极端兜底：题量不足时用剩余条目补齐
  if (picks.length < n) {
    for (const it of ITEM_LIST) {
      if (picks.length >= n) break
      if (!picked.has(it.id)) {
        picks.push(it.id)
        picked.add(it.id)
      }
    }
  }
  return picks
}

// 记录一次作答：答对升级、答错大幅降级（变成薄弱题，下一轮优先再来）
export function applyDrillAnswer(drill, itemId, ok) {
  const k = ((drill && drill.r) || 0) + 1
  const items = { ...((drill && drill.items) || {}) }
  const existed = Boolean(drill && drill.items && drill.items[itemId])
  const cur = items[itemId] || [0, 0, 0, 0, 0]
  let [level, seen, right, bad] = cur
  seen += 1
  if (ok) {
    right += 1
    level = Math.min(MAX_LEVEL, level + 1)
  } else {
    bad += 1
    level = Math.max(0, level - 1)
  }
  const due = k + GAP[level]
  items[itemId] = [level, seen, right, bad, due]
  return {
    drill: { ...(drill || createDrill()), items },
    prevLevel: cur[0],
    level,
    isNew: !existed,
  }
}

// 一轮结束：轮次 +1（下一轮的间隔从新轮次算起）
export function finishDrillRound(drill) {
  const d = drill || createDrill()
  return { ...d, r: (d.r || 0) + 1 }
}
