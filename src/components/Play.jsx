import { useEffect, useRef, useState } from 'react'
import { buildRound } from '../lib/quiz.js'
import { speak } from '../lib/speech.js'
import { sfxCorrect, sfxWrong } from '../lib/sfx.js'
import QuestionCard from './QuestionCard.jsx'

const TOTAL = 10
const MAX_HEARTS = 3

export default function Play({ mode, soundOn, onQuit, onFinish }) {
  const [questions] = useState(() => buildRound(mode.id, TOTAL))
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [hearts, setHearts] = useState(MAX_HEARTS)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [score, setScore] = useState(0)
  const [wrong, setWrong] = useState([])
  const timer = useRef(null)

  const q = questions[idx]
  const answered = picked !== null
  const isRight = answered && q && picked === q.answer

  useEffect(() => {
    if (!q || !q.autoSpeak) return undefined
    const t = setTimeout(() => {
      if (soundOn) speak(q.speak)
    }, 360)
    return () => clearTimeout(t)
  }, [q, soundOn])

  useEffect(() => () => clearTimeout(timer.current), [])

  const endRound = (done, wrongList, comboBest, totalScore) => {
    clearTimeout(timer.current)
    const total = questions.length
    const ratio = done / total
    const stars = done === total ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0
    onFinish({ correct: done, total, stars, bestCombo: comboBest, score: totalScore, wrong: wrongList })
  }

  const goNext = (done, wrongList, comboBest, totalScore) => {
    clearTimeout(timer.current)
    if (idx + 1 >= questions.length) endRound(done, wrongList, comboBest, totalScore)
    else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }

  const choose = (v) => {
    if (answered || !q) return
    const ok = v === q.answer
    setPicked(v)

    if (ok) {
      sfxCorrect()
      const gain = 10 + Math.min(combo, 4) * 2
      const nextScore = score + gain
      const nextCombo = combo + 1
      const nextBest = Math.max(bestCombo, nextCombo)
      const nextDone = correctCount + 1
      setScore(nextScore)
      setCombo(nextCombo)
      setBestCombo(nextBest)
      setCorrectCount(nextDone)
      if (soundOn && q.speak) setTimeout(() => speak(q.speak), 280)
      timer.current = setTimeout(() => {
        goNext(nextDone, wrong, nextBest, nextScore)
      }, 1500)
    } else {
      sfxWrong()
      setCombo(0)
      const nextHearts = hearts - 1
      setHearts(nextHearts)
      const nextWrong = [...wrong, q]
      setWrong(nextWrong)
      if (soundOn && q.speak) setTimeout(() => speak(q.speak), 320)
      if (nextHearts <= 0) {
        timer.current = setTimeout(() => {
          endRound(correctCount, nextWrong, bestCombo, score)
        }, 1600)
      }
    }
  }

  const isLast = idx + 1 >= questions.length
  const wide = q ? !q.options.every((o) => o.v.length <= 3) : false
  const progress = ((idx + (answered ? 1 : 0)) / questions.length) * 100

  return (
    <div className={`play c-${mode.color} ${answered ? 'answered' : ''}`}>
      <header className="hud">
        <button type="button" className="icon-btn" onClick={onQuit} aria-label="返回首页">
          ←
        </button>
        <div className="progress" role="progressbar" aria-valuenow={idx + 1} aria-valuemax={questions.length}>
          <span className="progress-fill" style={{ width: `${progress}%` }} />
          <span className="progress-label">
            {Math.min(idx + 1, questions.length)} / {questions.length}
          </span>
        </div>
        <div className="hearts" aria-label={`剩余 ${hearts} 颗爱心`}>
          {Array.from({ length: MAX_HEARTS }).map((_, i) => (
            <span key={i} className={i < hearts ? 'heart on' : 'heart'}>
              {i < hearts ? '❤️' : '🤍'}
            </span>
          ))}
        </div>
      </header>

      <div className="meta-row">
        <span className="mode-chip">
          {mode.emoji} {mode.name}
        </span>
        <span className="score-chip">得分 {score}</span>
        {combo >= 2 && <span className="combo-chip">连击 ×{combo} 🔥</span>}
      </div>

      {q && (
        <QuestionCard
          q={{ ...q, onSpeak: () => speak(q.speak) }}
          soundOn={soundOn}
        />
      )}

      <div className={`options ${wide ? 'wide' : ''}`}>
        {q &&
          q.options.map((o) => {
            let cls = 'opt'
            if (answered) {
              if (o.v === q.answer) cls += ' ok'
              else if (o.v === picked) cls += ' no'
              else cls += ' dim'
            }
            return (
              <button
                type="button"
                key={o.v}
                className={cls}
                onClick={() => choose(o.v)}
                disabled={answered}
              >
                <span className="opt-v">{o.v}</span>
                {o.s ? <span className="opt-s">{o.s}</span> : null}
              </button>
            )
          })}
      </div>

      {answered && (
        <div className={`feedback ${isRight ? 'ok' : 'no'}`}>
          <div className="fb-head">
            <span className="fb-emoji">{isRight ? '🎉' : '💡'}</span>
            <span className="fb-title">
              {isRight ? '读得真准！' : `正确答案：${q.answer}`}
            </span>
          </div>
          <p className="fb-hint">{q.hint}</p>
          <button
            type="button"
            className="btn primary block"
            onClick={() =>
              hearts <= 0
                ? endRound(correctCount, wrong, bestCombo, score)
                : goNext(correctCount, wrong, bestCombo, score)
            }
          >
            {hearts <= 0 ? '看看结果' : isLast ? '完成本关' : '下一题 →'}
          </button>
        </div>
      )}
    </div>
  )
}
