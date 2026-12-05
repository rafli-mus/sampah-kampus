import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Port khusus agar tidak bentrok dengan proyek Vite lain di 5173
  server: { port: 9999, strictPort: true },
  preview: { port: 9999, strictPort: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'logo-uimsya.png'],
      manifest: {
        name: 'Sampah Kampus UIMSYA',
        short_name: 'SampahKampus',
        description: 'Pendataan dan pelaporan sampah kampus Universitas KH. Mukhtar Syafaat (UIMSYA) Blokagung',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#0a5029',
        background_color: '#0a5029',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        navigateFallback: '/index.html',
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [{
          // Simpan potongan peta yang pernah dibuka agar tetap tampil saat offline
          urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\//,
          handler: 'CacheFirst',
          options: { cacheName: 'peta', expiration: { maxEntries: 300, maxAgeSeconds: 30 * 86400 } }
        }]
      }
    })
  ]
});
