import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Fonts stay as files: the site's security rule blocks fonts written into the CSS
  build: { assetsInlineLimit: 0 },
})
