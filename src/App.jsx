import { useCallback, useEffect, useState } from 'react'
import Home from './components/Home.jsx'
import Play from './components/Play.jsx'
import Result from './components/Result.jsx'
import Drill from './components/Drill.jsx'
import { MODES } from './lib/quiz.js'
import { ensureDrill } from './lib/drill.js'
import { initSpeech, stopSpeak, unlockAudio } from './lib/speech.js'

const KEY = 'yangcheng-yuwen-v1'

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

export default function App() {
  const [screen, setScreen] = useState('home')
  const [modeId, setModeId] = useState(null)
  const [result, setResult] = useState(null)
  const [progress, setProgress] = useState(load)
  const [soundOn, setSoundOn] = useState(true)
  const [round, setRound] = useState(0)

  useEffect(() => {
    initSpeech()
    window.addEventListener('pointerdown', unlockAudio, { once: true })
    return () => window.removeEventListener('pointerdown', unlockAudio)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress))
    } catch {
      /* ignore */
    }
  }, [progress])

  const mode = MODES.find((m) => m.id === modeId) || MODES[0]

  const start = useCallback((id) => {
    setModeId(id)
    setResult(null)
    setRound((r) => r + 1)
    setScreen(id === 'drill' ? 'drill' : 'play')
  }, [])

  const finish = useCallback(
    (res) => {
      setResult(res)
      setScreen('result')
      setProgress((p) => ({
        ...p,
        best: { ...(p.best || {}), [modeId]: Math.max((p.best || {})[modeId] || 0, res.stars) },
        plays: (p.plays || 0) + 1,
      }))
    },
    [modeId],
  )

  const saveDrill = useCallback((drill) => {
    setProgress((p) => ({ ...p, drill }))
  }, [])

  const home = useCallback(() => {
    stopSpeak()
    setScreen('home')
  }, [])

  return (
    <div className="app">
      <div className="bg-deco" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>
      <div className="shell">
        {screen === 'home' && (
          <Home
            progress={progress}
            soundOn={soundOn}
            onToggleSound={() => setSoundOn((s) => !s)}
            onStart={start}
          />
        )}
        {screen === 'play' && (
          <Play
            key={round}
            mode={mode}
            soundOn={soundOn}
            onToggleSound={() => setSoundOn((s) => !s)}
            onQuit={home}
            onFinish={finish}
          />
        )}
        {screen === 'drill' && (
          <Drill
            key={round}
            drill={ensureDrill(progress)}
            soundOn={soundOn}
            onToggleSound={() => setSoundOn((s) => !s)}
            onHome={home}
            onDrillChange={saveDrill}
          />
        )}
        {screen === 'result' && result && (
          <Result
            mode={mode}
            result={result}
            onRetry={() => start(mode.id)}
            onHome={home}
          />
        )}
      </div>
    </div>
  )
}
