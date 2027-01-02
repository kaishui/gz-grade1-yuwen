import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 相对路径基准：同一份 dist 同时适配 GitHub Pages 子路径与 WorkBuddy 根路径部署
export default defineConfig({
  base: './',
  plugins: [react()],
})
