import Mascot from './Mascot.jsx'
import { sfxWin, sfxLose } from '../lib/sfx.js'
import { useEffect } from 'react'

export default function Result({ mode, result, onRetry, onHome }) {
  const { correct, total, stars, bestCombo, score, wrong } = result

  useEffect(() => {
    if (stars >= 2) sfxWin()
    else sfxLose()
  }, [stars])

  const title =
    stars === 3 ? '太厉害了，全对！' : stars === 2 ? '很棒，继续加油！' : stars === 1 ? '有进步，再练一练！' : '别灰心，我们再来！'

  return (
    <div className={`result c-${mode.color}`}>
      <div className="result-card">
        <div className="result-mascot">
          <Mascot size={110} mood={stars >= 2 ? 'happy' : 'sad'} />
        </div>
        <h2 className="result-title">{title}</h2>
        <p className="result-sub">
          {mode.emoji} {mode.name} · 答对 {correct} / {total} 题
        </p>

        <div className="big-stars">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`big-star ${i < stars ? 'on' : ''}`} style={{ animationDelay: `${i * 0.13}s` }}>
              ★
            </span>
          ))}
        </div>

        <div className="stat-row">
          <div className="stat">
            <span className="stat-num">{score}</span>
            <span className="stat-label">得分</span>
          </div>
          <div className="stat">
            <span className="stat-num">{bestCombo}</span>
            <span className="stat-label">最高连击</span>
          </div>
          <div className="stat">
            <span className="stat-num">{Math.round((correct / total) * 100)}%</span>
            <span className="stat-label">正确率</span>
          </div>
        </div>

        {wrong && wrong.length > 0 && (
          <div className="review">
            <p className="review-title">这几个要记牢 👇</p>
            <ul className="review-list">
              {wrong.slice(0, 5).map((q, i) => (
                <li key={`${q.signature}-${i}`} className="review-item">
                  <span className="review-key">
                    {q.layout === 'char' ? q.head : q.layout === 'blend' ? `${q.sm}+${q.ym}` : q.head || q.prompt}
                  </span>
                  <span className="review-answer">{q.answer}</span>
                  <span className="review-hint">{q.hint}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="result-actions">
          <button type="button" className="btn primary block" onClick={onRetry}>
            再来一次
          </button>
          <button type="button" className="btn ghost block" onClick={onHome}>
            回到首页
          </button>
        </div>
      </div>
    </div>
  )
}
