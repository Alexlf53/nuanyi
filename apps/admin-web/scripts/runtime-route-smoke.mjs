import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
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

function parseServerBuildId(html) {
  const match = html.match(/\\"b\\":\\"([A-Za-z0-9_-]+)\\"/u);
  return match?.[1] || null;
}

async function assertAllowedRoute(base, route, expectedBuildId) {
  const response = await fetch(`${base}${route}`, { redirect: 'manual' });
  if (response.status !== 200) {
    throw new Error(`admin runtime route failed: ${route} -> HTTP ${response.status}`);
  }

  const html = await response.text();
  const serverBuildId = parseServerBuildId(html);
  if (!serverBuildId) {
    throw new Error(`admin runtime route did not expose a Next build id: ${route}`);
  }

  if (serverBuildId !== expectedBuildId) {
    throw new Error(`admin runtime build mismatch: ${route} -> ${serverBuildId}, expected ${expectedBuildId}`);
  }
}

const allowedRoutes = [
  '/leads',
  '/audit/company-onboarding',
  '/audit/disability-certifications',
];

for (const route of allowedRoutes) {
  await assertAllowedRoute(baseUrl, route, buildId);
}

for (const removedRoute of ['/interviews', '/leads/interviews']) {
  const response = await fetch(`${baseUrl}${removedRoute}`, { redirect: 'manual' });
  if (response.status !== 404) {
    throw new Error(`removed interview route must remain unavailable: ${removedRoute} -> HTTP ${response.status}`);
  }
}

async function runBuildMismatchFixtureCheck() {
  const expectedBuildId = 'fixture-expected-build';
  const server = createServer((request, response) => {
    const actualBuildId = request.url === '/match' ? expectedBuildId : 'fixture-wrong-build';
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(`<script>self.__next_f.push([1,"0:{\\"b\\":\\"${actualBuildId}\\"}"])</script>`);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('admin runtime fixture did not bind a local port');
  }

  const fixtureBase = `http://127.0.0.1:${address.port}`;
  await assertAllowedRoute(fixtureBase, '/match', expectedBuildId);
  let mismatchRejected = false;
  try {
    await assertAllowedRoute(fixtureBase, '/mismatch', expectedBuildId);
  } catch (error) {
    mismatchRejected = error instanceof Error && error.message.includes('admin runtime build mismatch');
  } finally {
    server.close();
  }

  if (!mismatchRejected) {
    throw new Error('admin runtime smoke fixture must reject a mismatched server build id');
  }
}

await runBuildMismatchFixtureCheck();

console.log(`admin runtime route smoke passed: build=${buildId} cwd=${process.cwd()} base=${baseUrl}`);
