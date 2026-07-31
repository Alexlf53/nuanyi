import assert from 'node:assert/strict';

import {
  assertModelContains,
  readWorkspaceDirectory,
  readWorkspaceFile,
} from './support/resume-lead-test-support';

function runInterviewPrismaSchemaContract() {
  const schema = readWorkspaceFile('prisma/schema.prisma');

  assertModelContains(schema, 'Application', [
    'userId',
    'companyId',
    'jobId',
    'jobGroupId',
    'jobSnapshot',
    'resumeSnapshot',
    'status',
    'statusSource',
    'sourceOperator',
    'submittedAt',
    'viewedAt',
    'statusHistory',
    'interviews',
    'lead',
    '@@unique([userId, jobGroupId])',
    '@@index([companyId, status, updatedAt(sort: Desc)])',
    '@@index([userId, submittedAt(sort: Desc)])',
    '@@map("applications")',
  ]);
  assertModelContains(schema, 'Job', [
    'salaryMode',
    'salaryMin',
    'salaryMax',
    'salaryMonths',
    '@@map("jobs")',
  ]);
  assertModelContains(schema, 'ApplicationStatusHistory', [
    'applicationId',
    'fromStatus',
    'toStatus',
    'sourceType',
    'operatorId',
    'remark',
    '@@index([applicationId, createdAt(sort: Desc)])',
    '@@map("application_status_histories")',
  ]);
  assertModelContains(schema, 'Interview', [
    'applicationId',
    'roundIndex',
    'status',
    'interviewTime',
    'interviewMethod',
    'interviewLink',
    'interviewLocation',
    'contactName',
    'contactMobile',
    'createdBy',
    'statusHistory',
    '@@unique([applicationId, roundIndex])',
    '@@index([applicationId, updatedAt(sort: Desc)])',
    '@@index([status, updatedAt(sort: Desc)])',
    '@@map("interviews")',
  ]);
  assertModelContains(schema, 'InterviewStatusHistory', [
    'interviewId',
    'fromStatus',
    'toStatus',
    'sourceType',
    'operatorId',
    'remark',
    '@@index([interviewId, createdAt(sort: Desc)])',
    '@@map("interview_status_histories")',
  ]);
  assertModelContains(schema, 'ApplicationLead', [
    'applicationId',
    'source',
    'userId',
    'companyId',
    'jobId',
    'applicationStatus',
    'leadStatus',
    'statusStartedAt',
    'assignedStaffId',
    'completionReason',
    'followRecords',
    '@@unique([applicationId])',
    '@@index([leadStatus, statusStartedAt(sort: Desc)])',
    '@@map("application_leads")',
  ]);
  assertModelContains(schema, 'ApplicationLeadFollowRecord', [
    'leadId',
    'contactTarget',
    'contactResult',
    'demandTags',
    'nextFollowAt',
    'operatorId',
    '@@index([leadId, createdAt(sort: Desc)])',
    '@@map("application_lead_follow_records")',
  ]);
}

function runPrismaMigrationHistoryContract() {
  const migrations = readWorkspaceDirectory('prisma/migrations').filter(
    (item) => item !== 'migration_lock.toml',
  );
  const jobMigration = migrations.find((item) =>
    item.includes('job_posting_schema'),
  );
  const salaryMonthsMigration = migrations.find((item) =>
    item.includes('job_salary_months'),
  );
  const interviewMigration = migrations.find((item) =>
    item.includes('interview_application_schema'),
  );
  const authMigration = migrations.find((item) =>
    item.includes('enterprise_auth_source_unification'),
  );
  const accountRoleMigration = migrations.find((item) =>
    item.includes('rbac_account_role_bindings'),
  );

  assert.equal(
    typeof jobMigration,
    'string',
    'Expected a job_posting_schema migration before application migrations',
  );
  assert.equal(
    typeof salaryMonthsMigration,
    'string',
    'Expected a job_salary_months migration after job schema migration',
  );
  assert.equal(
    typeof interviewMigration,
    'string',
    'Expected an interview_application_schema migration',
  );
  assert.equal(
    typeof authMigration,
    'string',
    'Expected auth_accounts migration',
  );
  assert.equal(
    typeof accountRoleMigration,
    'string',
    'Expected account-role migration',
  );
  assert.equal(
    (jobMigration as string) < (interviewMigration as string),
    true,
    'Job schema migration must sort before interview/application migration',
  );
  assert.equal(
    (interviewMigration as string) < (salaryMonthsMigration as string),
    true,
    'Salary months migration should sort after existing application migrations',
  );

  const jobMigrationSql = readWorkspaceFile(
    `prisma/migrations/${jobMigration}/migration.sql`,
  );
  const salaryMonthsMigrationSql = readWorkspaceFile(
    `prisma/migrations/${salaryMonthsMigration}/migration.sql`,
  );
  const interviewMigrationSql = readWorkspaceFile(
    `prisma/migrations/${interviewMigration}/migration.sql`,
  );
  const earlyAccountRoleSql = readWorkspaceFile(
    'prisma/migrations/20260714154000_rbac_account_role_binding/migration.sql',
  );
  const accountRoleSql = readWorkspaceFile(
    `prisma/migrations/${accountRoleMigration}/migration.sql`,
  );

  assert.equal(
    (authMigration as string) < (accountRoleMigration as string),
    true,
    'auth_accounts must exist before account-role bindings',
  );
  assert.equal(
    accountRoleSql.includes('CREATE TABLE IF NOT EXISTS "rbac_account_roles"'),
    true,
  );
  assert.equal(
    accountRoleSql.includes('REFERENCES "auth_accounts"("id")'),
    true,
  );
  assert.equal(accountRoleSql.includes('REFERENCES "rbac_roles"("id")'), true);
  assert.equal(
    earlyAccountRoleSql.includes('CREATE TABLE'),
    false,
    'Early account-role migration must not create duplicate DDL',
  );

  for (const tableName of [
    'jobs',
    'job_audit_tasks',
    'job_audit_histories',
    'job_operation_logs',
  ]) {
    assert.equal(
      jobMigrationSql.includes(`CREATE TABLE "${tableName}"`),
      true,
      `Expected job migration to create ${tableName}`,
    );
  }
  assert.equal(
    interviewMigrationSql.includes('REFERENCES "jobs"("id")'),
    true,
    'Interview/application migration should still reference the jobs table created by the prior migration',
  );
  assert.equal(
    salaryMonthsMigrationSql.includes('ADD COLUMN "salaryMonths" INTEGER'),
    true,
    'Salary months migration should add the non-destructive jobs.salaryMonths column',
  );

  const createdTables = new Set<string>();

  for (const migration of migrations) {
    const sql = readWorkspaceFile(
      `prisma/migrations/${migration}/migration.sql`,
    );
    const statements = sql
      .split(';')
      .map((statement) => statement.trim())
      .filter(Boolean);

    for (const statement of statements) {
      for (const referencedTable of [
        ...statement.matchAll(/REFERENCES "([^"]+)"/g),
      ].map((match) => match[1] as string)) {
        assert.equal(
          createdTables.has(referencedTable),
          true,
          `Migration ${migration} references ${referencedTable} before it is created`,
        );
      }

      const createdTable = /CREATE TABLE(?: IF NOT EXISTS)? "([^"]+)"/.exec(
        statement,
      )?.[1];
      if (createdTable) {
        createdTables.add(createdTable);
      }
    }
  }
}

export function runResumeLeadPrismaSchemaContract() {
  runInterviewPrismaSchemaContract();
  runPrismaMigrationHistoryContract();
}

if (process.argv[1]?.endsWith('resume-lead-prisma-schema-contract.test.ts')) {
  runResumeLeadPrismaSchemaContract();
  console.log('resume lead prisma schema contract passed');
}
