import { readFile } from 'node:fs/promises';

const files = {
  protectedPage: new URL('../src/features/enterprise-shell/protected-page.tsx', import.meta.url),
  enterpriseLayout: new URL('../src/app/(enterprise)/layout.tsx', import.meta.url),
  shell: new URL('../src/features/enterprise-shell/enterprise-shell.tsx', import.meta.url),
  loading: new URL('../src/features/enterprise-shell/enterprise-loading-state.tsx', import.meta.url),
  shellLogo: new URL('../src/features/enterprise-shell/enterprise-shell-logo.tsx', import.meta.url),
  jobs: new URL('../src/features/enterprise-pages/jobs-management-board.tsx', import.meta.url),
  applications: new URL('../src/features/enterprise-pages/applications-management-board.config.tsx', import.meta.url),
  applicationsBoard: new URL('../src/features/enterprise-pages/applications-management-board.tsx', import.meta.url),
  candidates: new URL('../src/features/enterprise-pages/candidates-management-board.config.tsx', import.meta.url),
  candidatesBoard: new URL('../src/features/enterprise-pages/candidates-management-board.tsx', import.meta.url),
  interviews: new URL('../src/features/enterprise-pages/interviews-management-board.tsx', import.meta.url),
  accounts: new URL('../src/features/enterprise-pages/accounts-management-board.tsx', import.meta.url),
  roles: new URL('../src/features/enterprise-pages/roles-management-board.tsx', import.meta.url),
  jobsRoute: new URL('../src/app/(enterprise)/jobs/page.tsx', import.meta.url),
  loginRoute: new URL('../src/app/login/page.tsx', import.meta.url),
};

const source = Object.fromEntries(await Promise.all(
  Object.entries(files).map(async ([key, path]) => [key, await readFile(path, 'utf8')]),
));

if (source.protectedPage.includes('await loadEnterpriseShellCompanyLogoUrl')) {
  throw new Error('Protected enterprise pages must not block shell rendering on the company logo request.');
}

if (!source.shell.includes('EnterpriseShellLogo') || !source.protectedPage.includes('EnterpriseContentLoading')) {
  throw new Error('Enterprise shell loading contract must include the async logo and content loading fallback.');
}

if (
  !source.enterpriseLayout.includes('EnterpriseShell')
  || !source.shell.includes('usePathname')
  || !source.jobsRoute.includes('ProtectedEnterprisePage')
  || source.protectedPage.includes('EnterpriseShell')
  || !source.protectedPage.includes("redirect('/no-permission')")
  || source.loginRoute.includes('EnterpriseShell')
) {
  throw new Error('Authenticated enterprise routes must retain the shell through their shared route layout.');
}

if (!source.shellLogo.includes('useEffect') || !source.shellLogo.includes('getCurrentCompanyProfile')) {
  throw new Error('Enterprise shell logo must load asynchronously after shell rendering.');
}

for (const [name, content] of Object.entries({ applications: source.applications, candidates: source.candidates })) {
  if (!content.includes('EnterpriseDetailLoading')) {
    throw new Error(`${name} detail loading must use the shared skeleton state.`);
  }
}

for (const [name, content] of Object.entries({
  jobs: source.jobs,
  applications: source.applicationsBoard,
  candidates: source.candidatesBoard,
  interviews: source.interviews,
  accounts: source.accounts,
  roles: source.roles,
})) {
  if (!content.includes('loading={loading}')) {
    throw new Error(`${name} list must retain Table.loading during real asynchronous reads.`);
  }
}

if (
  source.candidatesBoard.includes('onReload: () => void loadCandidates(submittedFiltersRef.current)')
  || source.candidatesBoard.includes('onChange: (page) => void loadCandidates({ ...submittedFiltersRef.current, page })')
  || !source.candidatesBoard.includes('function handleReloadCandidates()')
  || !source.candidatesBoard.includes('function handlePageChange(page: number)')
) {
  throw new Error('Candidate pagination filters must only read their ref from event handlers, never while rendering.');
}

console.log('enterprise ux loading state guard passed');
