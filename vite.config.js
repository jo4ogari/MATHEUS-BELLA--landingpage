import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    // No PC: os pedidos vão para o server.mjs (rode "npm start" em outra janela).
    proxy: { '/api': 'http://localhost:8787' },
  },
})
