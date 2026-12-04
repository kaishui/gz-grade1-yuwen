export default function QuestionCard({ q, soundOn }) {
  const { layout } = q

  return (
    <section className={`qcard layout-${layout}`} key={q.signature}>
      <div className="qtag">{q.tag}</div>

      {layout === 'char' && <div className="hero-char">{q.head}</div>}

      {layout === 'pinyin' && <div className="hero-pinyin">{q.head}</div>}

      {layout === 'blend' && (
        <div className="hero-blend">
          <span className="blend-part">{q.sm}</span>
          <span className="blend-sign">+</span>
          <span className="blend-part">{q.ym}</span>
          <span className="blend-sign">=</span>
          <span className="blend-q">?</span>
        </div>
      )}

      {layout === 'radical' && (
        <div className="hero-radical">
          <span className="radical-box">{q.head}</span>
          {q.sub && <span className="radical-name">{q.sub}</span>}
        </div>
      )}

      {layout === 'listen' && (
        <button
          type="button"
          className="speaker-big"
          onClick={() => soundOn && q.onSpeak?.()}
          aria-label="再听一次"
        >
          🔊
          <span className="speaker-tip">点我再听一次</span>
        </button>
      )}

      <p className="prompt">{q.prompt}</p>
    </section>
  )
}
