// 收集游戏中所有需要朗读的短句和字词，输出去重后的 JSON 数组
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'

const result = await build({
  entryPoints: ['src/lib/quiz.js'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
})

const tmp = '/tmp/gz-quiz-bundle.mjs'
writeFileSync(tmp, result.outputFiles[0].text)
const { buildRound } = await import(`${tmp}?t=${Date.now()}`)

const texts = new Set(['选项一', '选项二', '选项三', '选项四'])

for (const mode of ['pinyin', 'blend', 'chars', 'radical']) {
  for (let k = 0; k < 200; k += 1) {
    buildRound(mode, 10).forEach((q) => {
      ;(q.spoken || []).forEach((s) => texts.add(s))
      q.options.forEach((o) => {
        if (o.say) texts.add(o.say)
      })
      if (q.speak) texts.add(q.speak)
    })
  }
}

console.log(JSON.stringify([...texts].sort()))
