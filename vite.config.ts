import { defineConfig } from 'vite'

export default defineConfig({
  publicDir:false,
  build: {
    target: 'es2022',
    outDir: 'dist',
    reportCompressedSize:false,
    sourcemap: false,
    chunkSizeWarningLimit: 650
  },
  server: {
    host: '127.0.0.1',
    proxy: { '/api': 'http://127.0.0.1:3100' }
  }
})
