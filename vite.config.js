import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `/api` is forwarded to the local demo backend (server/index.js) used by `npm run full`.
const backend = `http://127.0.0.1:${process.env.BACKEND_PORT || 4000}`
const proxy = { '/api': { target: backend, changeOrigin: true } }

// `vite build --mode client` makes one self-contained HTML file (client-preview/index.html)
// that opens by double-click, with no server. It uses hash routing (see App.jsx).
export default defineConfig(({ mode }) => {
  const client = mode === 'client'
  return {
    plugins: [react(), tailwindcss(), ...(client ? [viteSingleFile()] : [])],
    base: client ? './' : '/',
    server: { port: 5173, proxy },
    preview: { proxy },
    build: client
      ? { outDir: 'client-preview', chunkSizeWarningLimit: 6000 }
      : { chunkSizeWarningLimit: 1500 },
  }
})
