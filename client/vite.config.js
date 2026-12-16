import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    watch: {
      ignored: ['**/public/floorplans/site1-ground-floor.pdf']
    },
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
});
