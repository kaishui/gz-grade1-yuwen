import { useCallback, useEffect, useRef, useState } from 'react'
import { buildDrillQuestion } from '../lib/quiz.js'
import {
  MAX_LEVEL, ROUND_SIZE, applyDrillAnswer, createDrill, drillStats, finishDrillRound, pickDrillItems,
} from '../lib/drill.js'
import { speak, stopSpeak } from '../lib/speech.js'
import { sfxCorrect, sfxWrong } from '../lib/sfx.js'
import Mascot from './Mascot.jsx'
import QuestionCard from './QuestionCard.jsx'

const NUM_LABEL = ['一', '二', '三', '四']
const MAX_REASK = 2

function buildQuestions(drill) {
  return pickDrillItems(drill, ROUND_SIZE)
    .map((id) => {
      const q = buildDrillQuestion(id)
      return q ? { ...q, primary: true, reask: false } : null
    })
    .filter(Boolean)
}

function emptySession() {
  return { asked: 0, firstRight: 0, newLearned: 0, newMastered: 0, wrong: [], bestCombo: 0, score: 0 }
}

export default function Drill({ drill, soundOn, onToggleSound, onHome, onDrillChange }) {
  const drillRef = useRef(drill)
  const [questions, setQuestions] = useState(() => buildQuestions(drill))
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [combo, setCombo] = useState(0)
  const [score, setScore] = useState(0)
  const [stats, setStats] = useState(() => drillStats(drill))
  const [phase, setPhase] = useState('quiz')
  const [summary, setSummary] = useState(null)
  const session = useRef(emptySession())
  const reask = useRef(new Map())
  const timer = useRef(null)
  const speakTimer = useRef(null)

  // 外部进度变化（首次进入、重置）时同步
  useEffect(() => {
    if (drill && drill !== drillRef.current) drillRef.current = drill
  }, [drill])

  const q = questions[idx]
  const answered = picked !== null
  const isRight = answered && q && picked === q.answer

  const readQuestion = useCallback(() => {
    if (!q || !soundOn) return
    const parts = [
      ...(q.spoken || [q.prompt]),
      ...q.options.flatMap((o, i) => [`选项${NUM_LABEL[i] || i + 1}`, o.say || o.v]),
    ]
    speak(parts)
  }, [q, soundOn])

  useEffect(() => {
    if (!q || !soundOn || phase !== 'quiz') return undefined
    const t = setTimeout(() => readQuestion(), 450)
    return () => clearTimeout(t)
  }, [q, soundOn, phase, readQuestion])

  useEffect(() => {
    if (!soundOn) stopSpeak()
  }, [soundOn])

  useEffect(
    () => () => {
      clearTimeout(timer.current)
      clearTimeout(speakTimer.current)
      stopSpeak()
    },
    [],
  )

  const startRound = useCallback((nextDrill) => {
    clearTimeout(timer.current)
    clearTimeout(speakTimer.current)
    stopSpeak()
    const base = nextDrill || drillRef.current
    setQuestions(buildQuestions(base))
    setIdx(0)
    setPicked(null)
    setCombo(0)
    setScore(0)
    session.current = emptySession()
    reask.current = new Map()
    setSummary(null)
    setPhase('quiz')
    setStats(drillStats(base))
  }, [])

  const finishRound = () => {
    clearTimeout(timer.current)
    clearTimeout(speakTimer.current)
    stopSpeak()
    const next = finishDrillRound(drillRef.current)
    drillRef.current = next
    onDrillChange(next)
    const after = drillStats(next)
    setStats(after)
    setSummary({ ...session.current, stats: after })
    setPhase('summary')
  }

  const goNext = () => {
    clearTimeout(timer.current)
    clearTimeout(speakTimer.current)
    if (idx + 1 >= questions.length) {
      finishRound()
    } else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }

  const choose = (v) => {
    if (answered || !q) return
    const ok = v === q.answer
    setPicked(v)
    const rightOpt = q.options.find((o) => o.v === q.answer)
    const feedbackSay = q.speak || rightOpt?.say

    // 记录掌握程度：答对升级、答错降级
    const res = applyDrillAnswer(drillRef.current, q.itemId, ok)
    drillRef.current = res.drill
    onDrillChange(res.drill)
    setStats(drillStats(res.drill))

    const ses = session.current
    if (q.primary) ses.asked += 1
    if (q.primary && ok) ses.firstRight += 1
    if (res.isNew) ses.newLearned += 1
    if (ok && res.level >= MAX_LEVEL && res.prevLevel < MAX_LEVEL) ses.newMastered += 1

    if (ok) {
      sfxCorrect()
      const gain = 10 + Math.min(combo, 4) * 2
      const nextCombo = combo + 1
      ses.bestCombo = Math.max(ses.bestCombo, nextCombo)
      ses.score += gain
      setCombo(nextCombo)
      setScore(ses.score)
      if (soundOn && feedbackSay) {
        speakTimer.current = setTimeout(() => speak(feedbackSay), 280)
      }
      timer.current = setTimeout(() => goNext(), 1500)
    } else {
      sfxWrong()
      setCombo(0)
      if (!ses.wrong.some((w) => w.key === q.itemId)) {
        ses.wrong.push({
          key: q.itemId,
          title: q.layout === 'char' ? q.head : q.layout === 'blend' ? `${q.sm}+${q.ym}` : q.head || q.tag,
          tag: q.tag,
          answer: q.answer,
          hint: q.hint,
        })
      }
      // 错题过 3 题再练一次，换一种问法
      const times = reask.current.get(q.itemId) || 0
      if (times < MAX_REASK) {
        const again = buildDrillQuestion(q.itemId, q.tag)
        if (again) {
          reask.current.set(q.itemId, times + 1)
          setQuestions((qs) => {
            const copy = [...qs]
            const pos = Math.min(copy.length, idx + 3)
            copy.splice(pos, 0, { ...again, primary: false, reask: true })
            return copy
          })
        }
      }
      if (soundOn && feedbackSay) {
        speakTimer.current = setTimeout(() => speak(feedbackSay), 320)
      }
    }
  }

  const handleReset = () => {
    const fresh = createDrill()
    drillRef.current = fresh
    onDrillChange(fresh)
    startRound(fresh)
  }

  if (phase === 'summary' && summary) {
    return (
      <DrillSummary
        summary={summary}
        onNext={() => startRound()}
        onHome={onHome}
        onReset={handleReset}
      />
    )
  }

  const isLast = idx + 1 >= questions.length
  const wide = q ? !q.options.every((o) => o.v.length <= 3) : false
  const progress = ((idx + (answered ? 1 : 0)) / Math.max(questions.length, 1)) * 100
  const allDone = stats.total > 0 && stats.seen >= stats.total

  return (
    <div className={`play c-orange ${answered ? 'answered' : ''}`}>
      <header className="hud">
        <button type="button" className="icon-btn" onClick={onHome} aria-label="返回首页">
          ←
        </button>
        <div className="progress" role="progressbar" aria-valuenow={idx + 1} aria-valuemax={questions.length}>
          <span className="progress-fill" style={{ width: `${progress}%` }} />
          <span className="progress-label">
            {Math.min(idx + 1, questions.length)} / {questions.length}
          </span>
        </div>
        <div className="drill-cov" aria-label={`已学 ${stats.seen} / ${stats.total}`}>
          已学 {stats.seen}/{stats.total}
        </div>
      </header>

      <div className="meta-row">
        <span className="mode-chip">📚 刷题模式</span>
        <span className="score-chip">得分 {score}</span>
        {combo >= 2 && <span className="combo-chip">连击 ×{combo} 🔥</span>}
        <button
          type="button"
          className="chip-btn"
          onClick={onToggleSound}
          aria-label={soundOn ? '关闭声音' : '打开声音'}
        >
          {soundOn ? '🔊 声音开' : '🔇 声音关'}
        </button>
      </div>

      {allDone && <p className="drill-alldone">🎉 一年级内容全部练过啦，现在专攻还不熟的！</p>}

      {q && <QuestionCard q={q} soundOn={soundOn} onReadQuestion={readQuestion} />}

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
              {isRight ? (q.reask ? '这次记住啦！' : '答对啦！') : `正确答案：${q.answer}`}
            </span>
          </div>
          <p className="fb-hint">{q.hint}</p>
          <button type="button" className="btn primary block" onClick={goNext}>
            {isLast ? '看看这轮成绩' : '下一题 →'}
          </button>
        </div>
      )}
    </div>
  )
}

function DrillSummary({ summary, onNext, onHome, onReset }) {
  const { firstRight, asked, newLearned, newMastered, wrong, stats, bestCombo } = summary
  const ratio = asked ? firstRight / asked : 0
  const title =
    asked > 0 && firstRight === asked
      ? '全对，太棒了！'
      : ratio >= 0.7
        ? '练得真不错！'
        : ratio >= 0.4
          ? '有进步，继续加油！'
          : '别着急，多练几次就会啦！'
  const allDone = stats.seen >= stats.total

  const reset = () => {
    if (typeof window !== 'undefined' && window.confirm('确定要清空刷题进度，从第一课重新开始吗？')) {
      onReset()
    }
  }

  return (
    <div className="result c-orange">
      <div className="result-card">
        <div className="result-mascot">
          <Mascot size={104} mood={ratio >= 0.4 ? 'happy' : 'sad'} />
        </div>
        <h2 className="result-title">{title}</h2>
        <p className="result-sub">
          📚 刷题模式 · 一次答对 {firstRight} / {asked} 题
        </p>

        <div className="stat-row">
          <div className="stat">
            <span className="stat-num">{newLearned}</span>
            <span className="stat-label">新学内容</span>
          </div>
          <div className="stat">
            <span className="stat-num">{newMastered}</span>
            <span className="stat-label">新学会</span>
          </div>
          <div className="stat">
            <span className="stat-num">{bestCombo}</span>
            <span className="stat-label">最高连击</span>
          </div>
        </div>

        <div className="cov-box">
          <div className="cov-head">
            <span>学习进度</span>
            <span className="cov-total">
              已学 {stats.seen} / {stats.total}
            </span>
          </div>
          {stats.byCat.map((c) => {
            const pct = c.total ? Math.round((c.seen / c.total) * 100) : 0
            return (
              <div className="cov-row" key={c.id}>
                <span className="cov-name">
                  {c.emoji} {c.name}
                </span>
                <span className="cov-bar">
                  <span className="cov-fill" style={{ width: `${pct}%` }} />
                </span>
                <span className="cov-num">
                  {c.seen}/{c.total}
                </span>
              </div>
            )
          })}
          {allDone && <p className="cov-done">🎉 一年级全部内容都练过一遍啦！</p>}
        </div>

        {wrong.length > 0 && (
          <div className="review">
            <p className="review-title">这几个多读两遍 👇</p>
            <ul className="review-list">
              {wrong.slice(0, 6).map((w) => (
                <li key={w.key} className="review-item">
                  <span className="review-key">{w.title}</span>
                  <span className="review-answer">{w.answer}</span>
                  <span className="review-hint">{w.hint}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="result-actions">
          <button type="button" className="btn primary block" onClick={onNext}>
            继续刷题
          </button>
          <button type="button" className="btn ghost block" onClick={onHome}>
            休息一下
          </button>
          <button type="button" className="link-btn" onClick={reset}>
            清空刷题进度
          </button>
        </div>
      </div>
    </div>
  )
}
