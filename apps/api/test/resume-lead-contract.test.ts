import { runResumeLeadAdminLeadsContract } from './resume-lead-admin-leads-contract.test';
import { runResumeLeadEnterpriseApplicationContract } from './resume-lead-enterprise-application-contract.test';
import { runResumeLeadInterviewContract } from './resume-lead-interview-contract.test';
import { runResumeLeadMiniappApplicationContract } from './resume-lead-miniapp-application-contract.test';
import { runResumeLeadPrismaContract } from './resume-lead-prisma-contract.test';

async function main() {
  await runResumeLeadMiniappApplicationContract();
  await runResumeLeadEnterpriseApplicationContract();
  await runResumeLeadInterviewContract();
  await runResumeLeadPrismaContract();
  await runResumeLeadAdminLeadsContract();

  console.log('resume lead api contract regression passed');
}

void main();
