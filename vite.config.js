import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages 项目站点路径：https://kaishui.github.io/gz-grade1-yuwen/
export default defineConfig({
  base: '/gz-grade1-yuwen/',
  plugins: [react()],
})
