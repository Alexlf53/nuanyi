import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ApplicationStatus } from '@nuanyi/shared-kernel';
import {
  getSafeLeadPoolActionErrorMessage,
  LeadPoolApiError,
} from '../../src/features/platform-pages/leads/lead-pool-policy';

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const actionApi = read(
  'src/features/platform-pages/leads/lead-pool-action-api.ts',
);
const page = read('src/features/platform-pages/leads/leads-page.tsx');
const dialogs = read(
  'src/features/platform-pages/leads/lead-pool-action-dialogs.tsx',
);
const mapper = read('src/features/platform-pages/leads/lead-pool-mapper.ts');
const detail = read(
  'src/features/platform-pages/leads/lead-pool-detail-panel.tsx',
);

[
  '/applications/${encodedLeadId}/follow-up',
  "buildLeadPoolActionPath('unifiedFollowup', payload.applicationId)",
  'leadPoolApi.unifiedFollowup',
  '本次跟进无实质状态或内容变更，未保存。',
  'await loadRows(submittedQuery)',
  'await refreshDetail(updatedLead.leadId)',
].forEach((token) => {
  if (!actionApi.includes(token) && !page.includes(token))
    throw new Error(`统一跟进运行时缺少：${token}`);
});

[
  'follow-records',
  'override-status',
  'leadPoolApi.followup',
  'leadPoolApi.overrideStatus',
].forEach((token) => {
  if (actionApi.includes(token) || page.includes(token))
    throw new Error(`统一跟进不得保留旧写入口：${token}`);
});

[
  'name="contactTarget"',
  "rules={[{ required: true, message: '请选择跟进对象' }]}",
  'applicationStatus: actionLead.applicationStatus',
  'name="interviewTime"',
  '请填写面试时间',
].forEach((token) => {
  if (!dialogs.includes(token)) throw new Error(`统一跟进表单缺少：${token}`);
});

if (!dialogs.includes('ApplicationStatus.InterviewInvited'))
  throw new Error('邀约面试必须受面试时间校验约束。');
if (
  !mapper.includes('latestInterview: lead.latestInterview') ||
  !detail.includes('title="最近面试"')
) {
  throw new Error('统一跟进读回必须展示 latestInterview。');
}
if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('参数错误', 400)) !==
  '参数错误'
)
  throw new Error('400 必须展示安全业务错误。');
if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('任意错误', 401)) !==
  '登录状态已失效，请重新登录'
)
  throw new Error('401 文案错误。');
if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('任意错误', 403)) !==
  '暂无权限执行该操作，请联系管理员'
)
  throw new Error('403 文案错误。');
if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('内部错误', 500)) !==
  '操作失败，请稍后重试'
)
  throw new Error('5xx 不得暴露后端错误。');
if (ApplicationStatus.InterviewInvited !== 'interview_invited')
  throw new Error('共享状态契约错误。');

console.log('admin unified lead followup guard passed');
