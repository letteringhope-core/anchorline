import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Change this to match your GitHub repo name when deploying to GitHub Pages,
  // e.g. '/anchorline/'. Leave as '/' if deploying to a custom domain or Firebase Hosting.
  base: '/anchorline/',
})
