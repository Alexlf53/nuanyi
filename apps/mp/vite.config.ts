import { defineConfig } from 'vite';
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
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
        resolve(__dirname, 'src/subpackages/job/job-location-static-map.jpg'),
        resolve(outputOptions.dir, 'subpackages/job/job-location-static-map.jpg'),
      );
    },
  };
}

function stripMiniappLegalComments() {
  let outputDirectory: string | undefined;

  async function stripFromDirectory(directory: string): Promise<void> {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const entryPath = resolve(directory, entry.name);

      if (entry.isDirectory()) {
        await stripFromDirectory(entryPath);
        continue;
      }

      if (!entry.name.endsWith('.js')) {
        continue;
      }

      const source = await readFile(entryPath, 'utf8');
      const minified = source.replace(/\/\*[*!][\s\S]*?\*\/\n?/g, '');

      if (minified !== source) {
        await writeFile(entryPath, minified);
      }
    }
  }

  return {
    name: 'strip-miniapp-legal-comments',
    apply: 'build' as const,
    writeBundle(outputOptions: { dir?: string }) {
      if (process.env.UNI_PLATFORM === 'mp-weixin' && outputOptions.dir) {
        outputDirectory = outputOptions.dir;
      }
    },
    async closeBundle() {
      if (!outputDirectory) {
        return;
      }

      await stripFromDirectory(outputDirectory);
      await writeFile(
        resolve(outputDirectory, 'THIRD_PARTY_LICENSES.txt'),
        '@vue/shared v3.4.21\n(c) 2018-present Yuxi (Evan) You and Vue contributors\nLicense: MIT\n',
      );
    },
  };
}

export default defineConfig({
  plugins: [uni(), copyJobDetailMapToSubpackage(), stripMiniappLegalComments()],
  build: {
    minify: 'esbuild',
    sourcemap: false,
    esbuild: {
      legalComments: 'none',
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler'
      }
    }
  }
});
