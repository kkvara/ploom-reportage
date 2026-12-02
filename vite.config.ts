import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  base:process.env.DEPLOY_BASE||'/',
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'prompt', includeAssets: ['ploom-logo.png','providers/*.svg','icons/*.png'],
    manifest: { name: 'Ploom Reportage', short_name: 'Ploom', description: 'Report attività Ploom', lang: 'it', start_url: './', scope:'./', display: 'standalone', theme_color: '#6660c6', background_color: '#f5f3fc', icons: [{src:'icons/icon-192.png',sizes:'192x192',type:'image/png'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icons/maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: (process.env.DEPLOY_BASE||'/')+'index.html', navigateFallbackDenylist: [/^\/api\//], maximumFileSizeToCacheInBytes: 4000000 }
  })],
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true }
});
