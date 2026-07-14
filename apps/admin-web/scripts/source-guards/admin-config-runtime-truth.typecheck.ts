import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const source = readFileSync(join(process.cwd(), 'src/features/platform-pages/settings/configs-page.tsx'), 'utf8');

for (const forbidden of [
  'configRows',
  'UI mock',
  'AdminTableActionButton',
  '当前展示的是平台侧可见配置样例',
  'requestAdminJson',
  'fetch(',
]) {
  if (source.includes(forbidden)) {
    throw new Error(`Config page must not fake runtime configuration through ${forbidden}`);
  }
}

for (const required of [
  '系统配置 API 尚未接入',
  '没有可读写的正式配置契约',
  '<Button disabled',
  '<Input disabled',
  '<Select disabled',
]) {
  if (!source.includes(required)) {
    throw new Error(`Config page must expose an explicit unavailable boundary: ${required}`);
  }
}

console.log('admin config runtime truth guard passed');
