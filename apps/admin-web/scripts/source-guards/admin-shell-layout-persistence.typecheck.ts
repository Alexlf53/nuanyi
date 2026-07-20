import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const appRoot = join(process.cwd(), 'src/app');
const read = (relativePath: string) => readFileSync(join(appRoot, relativePath), 'utf8');
const packageJson = readFileSync(join(process.cwd(), 'package.json'), 'utf8');
const collectRoutePages = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const path = join(directory, entry.name);
  if (entry.isDirectory()) return collectRoutePages(path);
  return entry.name === 'page.tsx' ? [path] : [];
});

const rootLayout = read('layout.tsx');
const appFrame = read('../features/admin-app-frame.tsx');

if (!rootLayout.includes('<AdminAppFrame>{children}</AdminAppFrame>')) {
  throw new Error('Root layout must retain the admin app frame across protected route navigation.');
}

if (!appFrame.includes("pathname === '/login'")) {
  throw new Error('Admin app frame must keep the login route outside the protected shell.');
}

if (!packageJson.includes('next dev --turbopack')) {
  throw new Error('Admin development server must use Turbopack to avoid Webpack route compile stalls.');
}

collectRoutePages(appRoot)
  .filter((path) => !path.endsWith('/login/page.tsx'))
  .forEach((path) => {
    if (readFileSync(path, 'utf8').includes('<AdminShell>')) {
      throw new Error(`Route page must not remount AdminShell during navigation: ${path}`);
    }
  });
