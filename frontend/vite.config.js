import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const BACKEND = process.env.BACKEND_URL || 'http://127.0.0.1:8001'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Django serves the build from /static/; Vercel (VERCEL=1) serves it from the root.
  base: command === 'build' && !process.env.VERCEL ? '/static/' : '/',
  server: {
    port: 3000,
    strictPort: true,
    host: true,
    proxy: {
      '/api': BACKEND,
      '/static/apology': BACKEND,
    },
    fs: { allow: ['..'] },
  },
  build: { outDir: 'dist', emptyOutDir: true },
}))
