import { defineConfig } from 'vite';
import * as uniPlugin from '@dcloudio/vite-plugin-uni';

const uni = typeof uniPlugin.default === 'function' ? uniPlugin.default : (uniPlugin.default as { default: typeof uniPlugin.default }).default;

export default defineConfig({
  plugins: [uni()],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler'
      }
    }
  }
});
