import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  officialLeads: readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-page.tsx'), 'utf8'),
  companyAudit: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/audit-page.tsx'), 'utf8'),
  disabilityAudit: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-page.tsx'), 'utf8'),
  jobAudit: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/job-audit-page.tsx'), 'utf8'),
} as const;

[
  ['官网线索', sources.officialLeads],
  ['公司入驻审核', sources.companyAudit],
  ['残疾证审核', sources.disabilityAudit],
].forEach(([pageName, source]) => {
  if (source.includes('<Button loading={isLoading} onClick={() => void loadRows(submittedQuery)}>重新拉取</Button>')
    || source.includes('<Button loading={isLoading} onClick={() => void refreshRows(listQuery)}>重新拉取</Button>')) {
    throw new Error(`${pageName} normal list toolbar must not render a manual reload action`);
  }
});

[
  ['公司入驻审核错误重试', sources.companyAudit, '<Button onClick={() => void refreshRows(listQuery)}>重新拉取</Button>'],
  ['职位审核列表错误重试', sources.jobAudit, '<Button onClick={() => void refreshRows()}>重新拉取</Button>'],
  ['职位审核详情错误重试', sources.jobAudit, 'selectedDetailJob ? void openDetail(selectedDetailJob) : setIsDetailOpen(false)'],
].forEach(([name, source, token]) => {
  if (!source.includes(token)) {
    throw new Error(`${name} must remain available`);
  }
});

console.log('admin acceptance normal-list reload guard passed');
