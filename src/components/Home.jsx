import Mascot from './Mascot.jsx'
import { MODES } from '../lib/quiz.js'
import { drillStats, ensureDrill } from '../lib/drill.js'
import { sfxTap } from '../lib/sfx.js'

function Stars({ n = 0, max = 3 }) {
  return (
    <span className="stars" aria-label={`已获得 ${n} 颗星`}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={i < n ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  )
}

export default function Home({ progress, soundOn, onToggleSound, onStart }) {
  const best = progress.best || {}
  const total = MODES.reduce((s, m) => s + (best[m.id] || 0), 0)
  const ds = drillStats(ensureDrill(progress))
  const drillPct = ds.total ? Math.round((ds.seen / ds.total) * 100) : 0

  return (
    <div className="home">
      <div className="topbar">
        <span className="badge">广州 · 一年级语文</span>
        <button
          type="button"
          className="sound-toggle"
          onClick={onToggleSound}
          aria-label={soundOn ? '关闭声音' : '打开声音'}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>
      </div>

      <header className="hero">
        <div className="hero-mascot">
          <Mascot size={104} />
        </div>
        <div className="hero-text">
          <h1>羊城小书童</h1>
          <p className="hero-sub">拼音 · 拼读 · 识字 · 偏旁部首</p>
        </div>
      </header>

      <div className="star-bar">
        <span className="star-bar-icon">🌟</span>
        <span className="star-bar-num">{total}</span>
        <span className="star-bar-label">颗星星</span>
        <span className="star-bar-hint">共 12 颗</span>
      </div>

      <div className="mode-grid">
        {MODES.map((m) => (
          <button
            type="button"
            key={m.id}
            className={`mode-card c-${m.color}`}
            onClick={() => {
              sfxTap()
              onStart(m.id)
            }}
          >
            <span className="mode-emoji">{m.emoji}</span>
            <span className="mode-name">{m.name}</span>
            <span className="mode-desc">{m.desc}</span>
            <Stars n={best[m.id] || 0} />
          </button>
        ))}
      </div>

      <button
        type="button"
        className="mode-card drill-card c-orange"
        onClick={() => {
          sfxTap()
          onStart('drill')
        }}
      >
        <span className="drill-head">
          <span className="mode-emoji">📚</span>
          <span className="drill-title">
            <span className="mode-name">刷题模式</span>
            <span className="mode-desc">一年级全题库 · 会的少重复</span>
          </span>
          <span className="drill-go">{ds.seen ? '继续 →' : '开始 →'}</span>
        </span>
        <span className="drill-bar" aria-hidden="true">
          <span className="drill-fill" style={{ width: `${drillPct}%` }} />
        </span>
        <span className="drill-meta">
          已学 {ds.seen} / {ds.total} 条 · 已学会 {ds.mastered} 条
        </span>
      </button>

      <div className="howto">
        <p className="howto-title">怎么玩</p>
        <ul>
          <li>每关 10 道题，答对越多星星越多。</li>
          <li>有 3 颗爱心，答错扣 1 颗，爱心用完就结束啦。</li>
          <li>📚 刷题模式：把一年级 700 个字、拼音、拼读、部首全部练一遍，不熟悉的常出现，学会的少重复。</li>
          <li>每题会自动读题目和选项，不认字也能玩；点「🔊 读题目」可以再听一次。</li>
          <li>选完会读出正确答案，跟着读一遍记得更牢。</li>
        </ul>
      </div>

      <footer className="foot">统编版一年级语文 · 上册 + 下册识字表（700 字）</footer>
    </div>
  )
}
