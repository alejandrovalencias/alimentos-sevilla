import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// El proxy hace que el navegador hable con un solo origen (cookie de sesión sin CORS).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: process.env.VITE_API_PROXY ?? 'http://127.0.0.1:3000', changeOrigin: true },
    },
  },
})
