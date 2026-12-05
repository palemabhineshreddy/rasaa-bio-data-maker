import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // The biodata app lives at theweddinglabs.com/biodata/; the umbrella home page is static (site/)
  base: '/biodata/',
  build: { outDir: 'dist/biodata' },
  plugins: [react()],
  server: { port: 5173 }
})
