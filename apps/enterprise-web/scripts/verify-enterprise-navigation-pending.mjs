import { readFile } from 'node:fs/promises';

const [shell, loadingBoundary, protectedPage, loginPage] = await Promise.all([
  readFile(new URL('../src/features/enterprise-shell/enterprise-shell.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/app/(enterprise)/loading.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-shell/protected-page.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/app/login/page.tsx', import.meta.url), 'utf8'),
]);

if (
  !shell.includes('useTransition')
  || !shell.includes('useOptimistic')
  || !shell.includes('router.prefetch')
  || !shell.includes('pendingHref')
  || !shell.includes('EnterpriseContentLoading')
) {
  throw new Error('Enterprise shell must provide immediate pending feedback and bounded menu prefetching.');
}

if (!loadingBoundary.includes('EnterpriseContentLoading')) {
  throw new Error('Enterprise route group must provide a content loading boundary.');
}

if (protectedPage.includes('pendingHref') || loginPage.includes('EnterpriseContentLoading')) {
  throw new Error('Navigation feedback must not replace page permission checks or affect login.');
}

console.log('enterprise navigation pending guard passed');
