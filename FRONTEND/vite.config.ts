import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  preview: {
    host: true,
    port: process.env.PORT ? Number(process.env.PORT) : 4173,
    // Web Service no Render usa vite preview; sem isso o host *.onrender.com é bloqueado
    allowedHosts: true,
  },
})
