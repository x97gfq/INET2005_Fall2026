import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,                  // listen on every address, so Docker can forward port 5173
    watch: { usePolling: true }, // Windows doesn't tell the container a file changed: check every 100 ms
    proxy: {
      // The browser asks Vite for /api/..., and Vite passes it on to the API.
      // One origin for the browser (localhost:5173), so no CORS.
      // API_TARGET comes from docker-compose.yml (http://api:3001); outside Docker it's localhost.
      '/api': process.env.API_TARGET || 'http://localhost:3001',
    },
  },
})
