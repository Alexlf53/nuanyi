import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const route = read('src/app/api/admin/materials/[materialId]/open/route.ts');
const preview = read('src/features/platform-pages/shared/admin-safe-material-preview.tsx');

for (const forbidden of ['platform-auditor-demo', 'NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID', 'x-admin-session-account-id', 'NextResponse.redirect']) {
  if (route.includes(forbidden)) throw new Error(`Material proxy must not use fallback or redirect leakage: ${forbidden}`);
}
for (const required of ['authorization', "startsWith('Bearer ')", 'redirect: \'follow\'', 'response.body', 'safeMaterialAccessError(401)']) {
  if (!route.includes(required)) throw new Error(`Material proxy authorization boundary missing: ${required}`);
}
for (const required of ['requestAdminResponse(materialHref, { requireAdminBearer: true })', 'buildAdminMaterialAccessHref(normalizedMaterialId)', 'response.ok', '暂不可查看']) {
  if (!preview.includes(required)) throw new Error(`Material preview must fail closed through the proxy: ${required}`);
}
for (const forbidden of ['privateUrl', 'ossUrl', 'material.url', 'window.location.href']) {
  if (preview.includes(forbidden)) throw new Error(`Material preview must not expose direct material URL: ${forbidden}`);
}

console.log('admin material proxy authorization guard passed');
