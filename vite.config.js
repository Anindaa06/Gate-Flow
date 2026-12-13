import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({ registerType: 'autoUpdate', includeAssets: ['favicon.svg'], workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: 'index.html' }, manifest: { name: 'Gate-Flow', short_name: 'Gate-Flow', description: 'Campus events and check-in', theme_color: '#4f46e5', background_color: '#ffffff', display: 'standalone', start_url: '/', icons: [] } })],
})
