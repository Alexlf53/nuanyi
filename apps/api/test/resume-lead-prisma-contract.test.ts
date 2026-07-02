import { runResumeLeadPrismaReadContract } from './resume-lead-prisma-read-contract.test';
import { runResumeLeadPrismaSchemaContract } from './resume-lead-prisma-schema-contract.test';
import { runResumeLeadPrismaWriteContract } from './resume-lead-prisma-write-contract.test';

export async function runResumeLeadPrismaContract() {
  await runResumeLeadPrismaReadContract();
  await runResumeLeadPrismaWriteContract();
  runResumeLeadPrismaSchemaContract();
}

if (process.argv[1]?.endsWith('resume-lead-prisma-contract.test.ts')) {
  void runResumeLeadPrismaContract().then(() => {
    console.log('resume lead prisma contract passed');
  });
}
