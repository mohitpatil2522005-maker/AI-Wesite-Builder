import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// During development the React app (5173) talks to the Express API (5000).
// We proxy `/api` and `/sites` so the frontend can use relative URLs and
// avoid CORS headaches. In production both can sit behind the same domain.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
      '/sites': 'http://localhost:5000',
    },
  },
})
