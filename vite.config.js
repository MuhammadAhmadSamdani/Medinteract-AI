import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// `/api` is forwarded to the local demo backend (server/index.js) used by `npm run full`.
const backend = `http://127.0.0.1:${process.env.BACKEND_PORT || 4000}`
const proxy = { '/api': { target: backend, changeOrigin: true } }

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, proxy },
  preview: { proxy },
  build: {
    chunkSizeWarningLimit: 1500,
  },
})
