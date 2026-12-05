import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Set BASE_PATH when hosting under a sub-path (e.g. GitHub Pages). Capacitor builds use '/'.
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
