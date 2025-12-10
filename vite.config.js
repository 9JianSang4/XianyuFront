import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    proxy: {
      '/api': { // 以 /api 开头的请求转发
        target: 'http://localhost:8080',
        changeOrigin: true,
        // 移除下面这行，保留 /api 前缀
        // rewrite: path => path.replace(/^\/api/, '') 
      }
    }
  }
})