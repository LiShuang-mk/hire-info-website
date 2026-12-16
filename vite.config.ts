import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// base 设为相对路径，兼容 GitHub Pages 的项目站点（username.github.io/repo/）
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  base: './',
  define: {
    // 构建时间戳，用于页面底部展示数据更新时间
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
  },
})