import assert from 'node:assert/strict';

import {
  mapMiniappApplicationRecordDetail,
  mapMiniappApplicationRecordPage,
  type MiniappApplicationRecordDetailDto,
  type MiniappApplicationRecordPageDto,
} from '../src/adapters/miniapp-application-record-mapper.ts';
import { buildMpRequestURL } from '../src/adapters/mp-request.ts';
import {
  getApplicationRecordDetail,
  getApplicationRecordData,
  mergeApplicationRecordsFromApi,
  mergeInterviewRecordsFromApi,
  resetCreatedApplicationRecordsForTest,
} from '../src/adapters/miniapp-application-record-store.ts';
import type { MiniappInterviewViewModel } from '../src/adapters/miniapp-interview-mapper.ts';

function createPage(applicationIds: string[], page: number, totalItems: number): MiniappApplicationRecordPageDto {
  return {
    items: applicationIds.map((applicationId) => ({
      applicationId,
      status: 'submitted',
      submittedAt: '2026-07-13T04:00:00.000Z',
      updatedAt: '2026-07-13T04:00:00.000Z',
      job: {
        jobId: `job-${applicationId}`,
        jobGroupId: `group-${applicationId}`,
        title: `职位 ${applicationId}`,
        companyLogoUrl: `/api/v1/miniapp/companies/company-${applicationId}/logo/file`,
      },
      company: {
        companyId: `company-${applicationId}`,
        companyName: `企业 ${applicationId}`,
      },
      resumeSnapshot: {
        resumeSnapshotId: `snapshot-${applicationId}`,
        resumeId: `resume-${applicationId}`,
        completion: { score: 100, missingItems: [] },
      },
    })),
    pagination: {
      page,
      pageSize: 2,
      totalItems,
      totalPages: Math.ceil(totalItems / 2),
    },
  };
}

resetCreatedApplicationRecordsForTest();

const firstPage = mapMiniappApplicationRecordPage(createPage(['application-1', 'application-2'], 1, 3));
assert.equal(firstPage.pagination.page, 1);
assert.equal(firstPage.pagination.pageSize, 2);
assert.equal(firstPage.pagination.totalItems, 3);
assert.equal(firstPage.pagination.hasMore, true);
assert.equal(
  firstPage.items[0]?.job.companyLogoUrl,
  buildMpRequestURL('/api/v1/miniapp/companies/company-application-1/logo/file'),
);

mergeApplicationRecordsFromApi(firstPage.items, { append: false });
assert.deepEqual(getApplicationRecordData().applicationScene.items.map((item) => item.id), ['application-1', 'application-2']);

const secondPage = mapMiniappApplicationRecordPage(createPage(['application-2', 'application-3'], 2, 3));
assert.equal(secondPage.pagination.hasMore, false);
mergeApplicationRecordsFromApi(secondPage.items, { append: true });
assert.deepEqual(getApplicationRecordData().applicationScene.items.map((item) => item.id), ['application-1', 'application-2', 'application-3']);

const emptyPage = mapMiniappApplicationRecordPage(createPage([], 1, 0));
assert.equal(emptyPage.pagination.hasMore, false);

resetCreatedApplicationRecordsForTest();
const duplicateJobPage = mapMiniappApplicationRecordPage({
  items: [
    {
      applicationId: 'application-earlier',
      status: 'submitted',
      submittedAt: '2026-07-10T04:00:00.000Z',
      updatedAt: '2026-07-10T04:00:00.000Z',
      job: { jobId: 'job-shared', jobGroupId: 'group-shared', title: '同一职位' },
      company: { companyId: 'company-shared', companyName: '同一企业' },
      resumeSnapshot: { resumeSnapshotId: 'snapshot-earlier', resumeId: 'resume-earlier', completion: { score: 100, missingItems: [] } },
    },
    {
      applicationId: 'application-latest',
      status: 'submitted',
      submittedAt: '2026-07-11T04:00:00.000Z',
      updatedAt: '2026-07-11T04:00:00.000Z',
      job: { jobId: 'job-shared', jobGroupId: 'group-shared', title: '同一职位' },
      company: { companyId: 'company-shared', companyName: '同一企业' },
      resumeSnapshot: { resumeSnapshotId: 'snapshot-latest', resumeId: 'resume-latest', completion: { score: 100, missingItems: [] } },
    },
  ],
  pagination: { page: 1, pageSize: 20, totalItems: 2, totalPages: 1 },
});
mergeApplicationRecordsFromApi(duplicateJobPage.items, { append: false });
assert.deepEqual(
  getApplicationRecordData().applicationScene.items.map((item) => item.id),
  ['application-latest'],
  'records for the same job must retain only the latest application for detail navigation',
);

const invitationDetail: MiniappApplicationRecordDetailDto = {
  ...createPage(['application-invited'], 1, 1).items[0]!,
  status: 'interview_invited',
  interview: {
    interviewId: 'interview-invited',
    status: 'pending_confirmation',
    interviewTime: '2026-08-04T14:30:00+08:00',
    interviewMethod: 'onsite',
    interviewLocation: '杭州市西湖区暖益路 88 号',
    contactName: '陈老师',
    contactMobile: '13800138000',
    remark: '请提前十分钟到达。',
    updatedAt: '2026-08-03T04:00:00.000Z',
  },
  statusHistory: [
    {
      historyId: 'history-submitted',
      toStatus: 'submitted',
      sourceType: 'system',
      createdAt: '2026-08-02T04:00:00.000Z',
    },
    {
      historyId: 'history-invited',
      toStatus: 'interview_invited',
      sourceType: 'enterprise',
      remark: '企业发起面试邀约',
      createdAt: '2026-08-03T04:00:00.000Z',
    },
    {
      historyId: 'history-pending-confirmation',
      toStatus: 'pending_confirmation',
      sourceType: 'enterprise',
      createdAt: '2026-08-03T05:00:00.000Z',
    },
    {
      historyId: 'history-passed',
      toStatus: 'passed',
      sourceType: 'enterprise',
      createdAt: '2026-08-03T06:00:00.000Z',
    },
  ],
};
const invitationView = mapMiniappApplicationRecordDetail(invitationDetail);
assert.deepEqual(invitationView.timeline.map((item) => ({
  statusText: item.statusText,
  hasInvitationView: item.hasInvitationView,
})), [
  { statusText: '已投递', hasInvitationView: false },
  { statusText: '已邀约面试', hasInvitationView: true },
  { statusText: '待求职者接受面试', hasInvitationView: false },
  { statusText: '面试通过', hasInvitationView: false },
]);
assert.deepEqual(invitationView.timeline.map((item) => ({
  sourceText: item.sourceText,
  remark: item.remark,
})), [
  { sourceText: '系统记录', remark: '求职者已成功投递，等待企业处理。' },
  { sourceText: '企业', remark: '企业发起面试邀约' },
  { sourceText: '企业', remark: '企业已发出面试邀约，等待求职者接受或拒绝。' },
  { sourceText: '企业', remark: '恭喜，面试通过' },
]);
assert.deepEqual(invitationView.interview, {
  interviewId: 'interview-invited',
  roundIndex: 1,
  status: 'pending_confirmation',
  statusView: {
    label: '待确认',
    tone: 'warning',
    description: '企业已发出面试邀约，等待求职者接受或拒绝。',
    canRespond: true,
    isTerminal: false,
  },
  time: '2026年8月4日 14:30',
  method: '现场面试',
  interviewLink: undefined,
  interviewLocation: '杭州市西湖区暖益路 88 号',
  contactName: '陈老师',
  contactMobile: '13800138000',
  remark: '请提前十分钟到达。',
  updatedAt: '2026-08-03T04:00:00.000Z',
});

resetCreatedApplicationRecordsForTest();
mergeApplicationRecordsFromApi([invitationView], { append: false });
const invitationInterview: MiniappInterviewViewModel = {
  interviewId: 'interview-invited',
  applicationId: 'application-invited',
  status: 'pending_confirmation',
  statusView: invitationView.interview!.statusView,
  job: invitationView.job,
  createdAt: '2026-08-03T04:00:00.000Z',
  updatedAt: '2026-08-03T04:00:00.000Z',
  statusHistory: [{
    id: 'interview-history-pending',
    toStatus: 'pending_confirmation',
    statusView: invitationView.interview!.statusView,
    sourceText: '企业反馈',
    remark: '企业发起面试邀约',
    createdAt: '2026年8月3日 12:00',
  }],
};
mergeInterviewRecordsFromApi([invitationInterview], { append: false });
assert.deepEqual(
  getApplicationRecordDetail('application-invited')?.timeline.map((item) => item.statusText),
  ['已投递', '已邀约面试', '待求职者接受面试', '面试通过'],
  '详情必须保留完整投递时间线，不能被面试列表状态覆盖',
);

console.info('miniapp application pagination readback verification passed');
