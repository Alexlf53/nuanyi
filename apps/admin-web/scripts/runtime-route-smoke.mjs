import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const expectedCwd = process.env.ADMIN_WEB_EXPECTED_CWD || process.cwd();
const baseUrl = process.env.ADMIN_WEB_URL || 'http://127.0.0.1:3003';
const buildIdPath = join(expectedCwd, '.next', 'BUILD_ID');

if (process.cwd() !== expectedCwd) {
  throw new Error(`admin runtime smoke must run from the built admin-web cwd: ${process.cwd()}`);
}

if (!existsSync(buildIdPath)) {
  throw new Error(`admin runtime smoke cannot find build output: ${buildIdPath}`);
}

const buildId = readFileSync(buildIdPath, 'utf8').trim();
if (!buildId) {
  throw new Error(`admin runtime smoke found an empty build id: ${buildIdPath}`);
}

const allowedRoutes = [
  '/leads',
  '/audit/company-onboarding',
  '/audit/disability-certifications',
];

for (const route of allowedRoutes) {
  const response = await fetch(`${baseUrl}${route}`, { redirect: 'manual' });
  if (response.status !== 200) {
    throw new Error(`admin runtime route failed: ${route} -> HTTP ${response.status}`);
  }
}

for (const removedRoute of ['/interviews', '/leads/interviews']) {
  const response = await fetch(`${baseUrl}${removedRoute}`, { redirect: 'manual' });
  if (response.status !== 404) {
    throw new Error(`removed interview route must remain unavailable: ${removedRoute} -> HTTP ${response.status}`);
  }
}

console.log(`admin runtime route smoke passed: build=${buildId} cwd=${process.cwd()} base=${baseUrl}`);
