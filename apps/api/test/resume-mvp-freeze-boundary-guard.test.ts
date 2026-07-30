import assert from 'node:assert/strict';
import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  applicationStatusMeta,
  deliveryLeadStatusMeta,
  resumeEducationOptions,
  resumeWorkYearsOptions,
} from '@nuanyi/shared-kernel';
import { readWorkspaceFile } from './support/source-test-support';

const resumeMvpApplicationStatuses = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Viewed,
  ApplicationStatus.NotSuitable,
  ApplicationStatus.Cancelled,
  ApplicationStatus.InterviewInvited,
] as const;

const resumeMvpInterviewStatuses = [
  InterviewStatus.PendingConfirmation,
  InterviewStatus.Accepted,
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
  InterviewStatus.PendingInterview,
  InterviewStatus.Completed,
  InterviewStatus.Passed,
  InterviewStatus.NotPassed,
] as const;

const resumeMvpLeadStatuses = [
  DeliveryLeadStatus.PendingAssignment,
  DeliveryLeadStatus.PendingFollow,
  DeliveryLeadStatus.Following,
  DeliveryLeadStatus.Completed,
] as const;

const legacyLeadStatuses = Object.values(DeliveryLeadStatus).filter(
  (status) => !resumeMvpLeadStatuses.includes(status),
);

function extractInterfaceSource(source: string, name: string): string {
  const marker = `export interface ${name} `;
  const start = source.indexOf(marker);

  assert.notEqual(start, -1, `Expected ${name} to exist in shared contracts`);

  const nextInterface = source.indexOf('\nexport interface ', start + marker.length);
  const nextType = source.indexOf('\nexport type ', start + marker.length);
  const candidates = [nextInterface, nextType].filter((index) => index !== -1);
  const end = candidates.length > 0 ? Math.min(...candidates) : source.length;

  return source.slice(start, end);
}

function runResumeMvpFreezeBoundaryGuard() {
  assert.deepEqual(resumeEducationOptions, [
    '初中及以下',
    '中专/中技',
    '高中',
    '大专',
    '本科',
    '硕士',
    '博士',
  ]);
  assert.deepEqual(resumeWorkYearsOptions, [
    '应届生',
    '1年以内',
    '1-3年',
    '3-5年',
    '5-10年',
    '10年以上',
  ]);
  assert.equal(resumeEducationOptions.includes('不限'), false);
  assert.equal(resumeWorkYearsOptions.includes('不限'), false);

  assert.deepEqual(Object.values(InterviewStatus), resumeMvpInterviewStatuses);
  assert.equal(
    applicationStatusMeta[ApplicationStatus.InterviewAccepted].description.includes('历史兼容'),
    true,
    'interview_accepted must remain a legacy compatibility status, not a current write target',
  );
  assert.equal(
    applicationStatusMeta[ApplicationStatus.InterviewCompleted].description.includes('历史兼容'),
    true,
    'interview_completed must remain a legacy compatibility status, not a current write target',
  );
  assert.equal(Object.values(InterviewStatus).includes('no_show' as InterviewStatus), false);
  assert.equal(JSON.stringify(Object.values(InterviewStatus)).includes('爽约'), false);

  for (const status of resumeMvpApplicationStatuses) {
    assert.equal(applicationStatusMeta[status].value, status);
  }

  for (const status of resumeMvpLeadStatuses) {
    assert.equal(
      deliveryLeadStatusMeta[status].description.includes('MVP 投递线索池主状态'),
      true,
      `${status} should be documented as an MVP lead status`,
    );
  }
  for (const status of legacyLeadStatuses) {
    assert.equal(
      deliveryLeadStatusMeta[status].description.includes('Legacy'),
      true,
      `${status} should remain marked as legacy compatibility`,
    );
  }

  const contractsSource = readWorkspaceFile('packages/shared-kernel/src/contracts/index.ts');
  const applicationStatusSource = readWorkspaceFile('packages/shared-kernel/src/status/application.ts');
  const permissionSource = readWorkspaceFile('packages/shared-kernel/src/permissions/index.ts');
  const enterpriseApplicationQuery = extractInterfaceSource(contractsSource, 'EnterpriseApplicationQueryDto');
  const interviewReadQuery = extractInterfaceSource(contractsSource, 'InterviewReadQueryDto');
  const adminLeadQuery = extractInterfaceSource(contractsSource, 'AdminApplicationLeadQueryDto');

  assert.equal(
    enterpriseApplicationQuery.includes('DeliveryLeadStatus'),
    false,
    'enterprise application query must not expose platform lead pool states as user-facing application states',
  );
  assert.equal(
    interviewReadQuery.includes('DeliveryLeadStatus'),
    false,
    'interview query must not expose platform lead pool states as user-facing interview states',
  );
  assert.equal(
    adminLeadQuery.includes('ApplicationStatus | DeliveryLeadStatus'),
    true,
    'admin lead pool query is the only resume MVP read query allowed to combine application and lead statuses',
  );
  for (const removedToken of [
    ['mark', 'suitable'].join('_'),
    ['suitable', 'pending', 'invite'].join('_'),
    ['continue', 'processing'].join('_'),
    ['enterprise', 'talent', 'shortlist'].join('.'),
  ]) {
    assert.equal(contractsSource.includes(removedToken), false);
    assert.equal(applicationStatusSource.includes(removedToken), false);
    assert.equal(permissionSource.includes(removedToken), false);
  }
}

runResumeMvpFreezeBoundaryGuard();
console.log('resume mvp freeze boundary guard passed');
