import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'


// The site is served from the domain root (cpc-conf.github.io or a custom domain).
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: [
        path.resolve(import.meta.dirname, 'index.html'),
        path.resolve(import.meta.dirname, 'en.html'),
        path.resolve(import.meta.dirname, 'ja.html'),
      ],
    },
  },
})
