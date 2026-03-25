import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'shield.svg'],
      manifest: {
        name: 'OSINT Detective Game-front',
        short_name: 'OSINT LAB',
        description: 'Interface OSINT LAB — API em projeto separado',
        start_url: '/',
        display: 'standalone',
        background_color: '#0a0a0f',
        theme_color: '#00ff88',
        orientation: 'portrait-primary',
        icons: [
          {
            src: '/shield.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html'
      }
    })
  ],
  server: {
    port: 3000,
    proxy: {
      // API REST — browser: http://localhost:3000/api/... → http://localhost:3001/api/...
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      // Documentação Swagger no mesmo origin do Vite (evita mudar de porta só para ver o UI)
      // Backend: http://localhost:3001/api-docs/ | http://localhost:3001/openapi.json
      // Dev:       http://localhost:3000/api-docs/ | http://localhost:3000/openapi.json
      '/openapi.json': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      '/api-docs': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});
