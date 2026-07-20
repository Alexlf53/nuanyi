import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const shellSource = readFileSync(join(projectRoot, 'src/features/admin-shell.tsx'), 'utf8');

[
  'usePathname, useRouter',
  'useTransition',
  'setPendingRouteKey(route.key)',
  'startRouteTransition(() => router.push(route.path))',
  'event.metaKey',
  'event.ctrlKey',
  'router.prefetch(route.path)',
  "visibility.status === 'ready'",
  'visibility.canAccessRoute(route.key)',
  'selectedKeys={[pendingRouteKey ?? activeRoute.key]}',
  'isContentNavigationPending',
  '正在打开${pendingRoute.label}',
  'canAccessActiveRoute && !isContentNavigationPending ? children : null',
].forEach((token) => {
  if (!shellSource.includes(token)) {
    throw new Error(`admin navigation pending seam is missing: ${token}`);
  }
});

if (!shellSource.includes('setPendingRouteKey(null)')) {
  throw new Error('admin navigation pending state must reset after navigation completes or cancels.');
}

console.log('admin navigation pending guard passed');
