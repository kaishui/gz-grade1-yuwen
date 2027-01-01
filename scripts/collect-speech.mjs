// 收集游戏中所有需要朗读的短句和字词，输出去重后的 JSON 数组
// 现在题库约 700 字，改为穷举所有可能的题目，保证不漏掉任何一条朗读文本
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
const { collectSpeechTexts } = await import(`${tmp}?t=${Date.now()}`)

console.log(JSON.stringify(collectSpeechTexts()))
