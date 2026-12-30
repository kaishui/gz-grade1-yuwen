import Mascot from './Mascot.jsx'
import { MODES } from '../lib/quiz.js'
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

      <div className="howto">
        <p className="howto-title">怎么玩</p>
        <ul>
          <li>每关 10 道题，答对越多星星越多。</li>
          <li>有 3 颗爱心，答错扣 1 颗，爱心用完就结束啦。</li>
          <li>每题会自动读题目和选项，不认字也能玩；点「🔊 读题目」可以再听一次。</li>
          <li>选完会读出正确答案，跟着读一遍记得更牢。</li>
        </ul>
      </div>

      <footer className="foot">统编版一年级语文 · 上 / 下册识字表</footer>
    </div>
  )
}
