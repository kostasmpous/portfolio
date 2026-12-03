import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Hosted on Vercel, served from the domain root.
export default defineConfig({
  plugins: [react()],
})
