import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// نشر GitHub Pages للمستودع sow: https://<user>.github.io/sow/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/sow/' : '/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
}))
