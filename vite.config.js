import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const laravel = 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  // The built app is served by Laravel from public/app (see routes/web.php).
  // With `npm run dev` it is available at http://localhost:5173/app/
  base: '/app/',
  build: { outDir: 'public/app', emptyOutDir: true },
  server: { proxy: { '/api': laravel, '/storage': laravel } },
})
