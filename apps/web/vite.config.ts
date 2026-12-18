import { fileURLToPath, URL } from 'node:url'
import { PrimeVueResolver } from '@primevue/auto-import-resolver'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss(), Components({ resolvers: [PrimeVueResolver()], dts: 'components.d.ts' })],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8787' }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: { primevue: ['primevue/config', '@primeuix/themes/aura'], vendor: ['vue', 'vue-router', 'pinia'] }
      }
    }
  }
})
