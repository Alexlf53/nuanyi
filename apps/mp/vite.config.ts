import { defineConfig } from 'vite';
import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import * as uniPlugin from '@dcloudio/vite-plugin-uni';

const uni = typeof uniPlugin.default === 'function' ? uniPlugin.default : (uniPlugin.default as { default: typeof uniPlugin.default }).default;

function copyJobDetailMapToSubpackage() {
  return {
    name: 'copy-job-detail-map-to-subpackage',
    apply: 'build' as const,
    async writeBundle(outputOptions: { dir?: string }) {
      if (process.env.UNI_PLATFORM !== 'mp-weixin' || !outputOptions.dir) {
        return;
      }

      await copyFile(
        resolve(__dirname, 'src/subpackages/job/job-location-static-map.png'),
        resolve(outputOptions.dir, 'subpackages/job/job-location-static-map.png'),
      );
    },
  };
}

export default defineConfig({
  plugins: [uni(), copyJobDetailMapToSubpackage()],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler'
      }
    }
  }
});
