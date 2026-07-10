import {
  CompanyAuthStatus,
  EnterpriseDataScope,
  EnterpriseRoleCode,
  InterviewStatus,
  enterpriseHrPermissions,
  type EnterpriseInterviewDetailDto,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';

import {
  buildEnterpriseInterviewApiListQuery,
  buildInterviewActionRequest,
  createEnterpriseInterviewSessionContext,
  executeEnterpriseInterviewAction,
  getInterviewApiFieldGapPolicy,
  getInterviewActionDescriptors,
  getInterviewActionExecutionReadiness,
  getInterviewActionRequestPath,
  getInterviewActionRefreshWarningMessage,
  getInterviewActionSuccessMessage,
  getInterviewDetail,
  getInterviewReinviteFormGapPolicy,
  getInterviewReadSource,
  getInterviewStatusPresentation,
  interviewActionReadinessCopy,
  interviewStatusOptions,
  isExceptionInterviewStatus,
  isExecutableInterviewActionKey,
  isPendingInterviewDisplayStatus,
  isReinvitableInterviewStatus,
  mapEnterpriseInterviewDtoForTypecheck,
} from './interviews/interview-management-adapter';

if (interviewStatusOptions.length !== 5) {
  throw new Error('Interview status filter options must stay on the five enterprise display tabs.');
}

for (const statusOption of [
  { value: 'pending_confirmation', label: '待确认' },
  { value: 'pending_interview', label: '待面试' },
  { value: 'passed', label: '通过' },
  { value: 'not_passed', label: '未通过' },
  { value: 'exception', label: '异常' },
]) {
  const option = interviewStatusOptions.find((item) => item.value === statusOption.value);
  if (!option || option.label !== statusOption.label) {
    throw new Error(`Interview status option must expose ${statusOption.label}.`);
  }
}

if (getInterviewStatusPresentation(InterviewStatus.Accepted).label !== '待面试') {
  throw new Error('Accepted interviews must be displayed as 待面试.');
}

if (getInterviewStatusPresentation(InterviewStatus.Completed).label !== '待面试') {
  throw new Error('Completed interviews must be displayed as 待面试.');
}

if (getInterviewStatusPresentation(InterviewStatus.Rejected).label !== '异常') {
  throw new Error('Rejected interviews must be displayed as 异常.');
}

if (getInterviewStatusPresentation(InterviewStatus.Cancelled).label !== '异常') {
  throw new Error('Cancelled interviews must be displayed as 异常.');
}

if (getInterviewStatusPresentation(InterviewStatus.Expired).label !== '异常') {
  throw new Error('Expired interviews must be displayed as 异常.');
}

if (!isPendingInterviewDisplayStatus(InterviewStatus.Accepted) || !isPendingInterviewDisplayStatus(InterviewStatus.Completed)) {
  throw new Error('Accepted and completed interviews must stay within pending interview display bucket.');
}

if (!isExceptionInterviewStatus(InterviewStatus.Rejected) || !isExceptionInterviewStatus(InterviewStatus.Cancelled) || !isExceptionInterviewStatus(InterviewStatus.Expired)) {
  throw new Error('Rejected, cancelled and expired interviews must stay within exception display bucket.');
}

const mappedApiDetail = mapEnterpriseInterviewDtoForTypecheck(createInterviewDetailDto());
const fieldGapPolicy = getInterviewApiFieldGapPolicy();
const reinviteFormGapPolicy = getInterviewReinviteFormGapPolicy();
if (mappedApiDetail.status !== InterviewStatus.PendingConfirmation) {
  throw new Error('Interview API detail mapper must preserve shared-kernel status.');
}
if (mappedApiDetail.contactName !== '张婷') {
  throw new Error('Interview API detail mapper must preserve contact name.');
}
if (mappedApiDetail.method !== 'video') {
  throw new Error('Interview API detail mapper must normalize online method to video.');
}
if (!mappedApiDetail.history.length) {
  throw new Error('Interview API detail mapper must expose status history.');
}
if (mappedApiDetail.history[0].source !== '平台客服') {
  throw new Error('Interview status history mapper must expose platform customer service source.');
}
if (mappedApiDetail.history[0].operator !== 'platform-agent-1') {
  throw new Error('Interview status history mapper must expose status history operator.');
}
if (mappedApiDetail.history[0].fromStatus !== InterviewStatus.PendingConfirmation) {
  throw new Error('Interview status history mapper must preserve previous status.');
}
if (fieldGapPolicy.roundLabelFallback !== '未填写') {
  throw new Error('Interview round fallback label must stay on natural empty-state copy.');
}
if (fieldGapPolicy.ownerLabelFallback !== '企业招聘负责人') {
  throw new Error('Interview owner fallback label must stay centralized in adapter.');
}
if (fieldGapPolicy.locationLabelFallback !== '未填写') {
  throw new Error('Interview location fallback label must stay on natural empty-state copy.');
}
if (fieldGapPolicy.contactLabelFallback !== '未填写') {
  throw new Error('Interview contact fallback label must stay on safe empty-state copy.');
}
if (fieldGapPolicy.contactPhoneFallback !== '未填写') {
  throw new Error('Interview contact phone fallback label must stay on natural empty-state copy.');
}
if (fieldGapPolicy.methodFilterSource !== 'adapter_post_filter') {
  throw new Error('Interview method filter gap must stay adapter-owned until API query support lands.');
}
if (reinviteFormGapPolicy.mode !== 'minimal_api_compatible') {
  throw new Error('Interview reinvite form gap policy must remain explicit about minimal API compatibility before contract lands.');
}
if (reinviteFormGapPolicy.summary.includes('API')) {
  throw new Error('Interview reinvite form gap policy must not expose engineering wording to users.');
}
if (reinviteFormGapPolicy.specPath !== 'docs/tasks/enterprise-web/interview-reinvite-form-gap-spec.md') {
  throw new Error('Interview reinvite form gap policy must point to the tracked spec document.');
}
if (JSON.stringify(reinviteFormGapPolicy).includes('contactName') || JSON.stringify(reinviteFormGapPolicy).includes('contactPhone')) {
  throw new Error('Interview reinvite form gap policy must not pretend the formal reinvite request fields are already settled.');
}

const sessionContext = createEnterpriseInterviewSessionContext(createSession());
if (sessionContext.companyId !== 'company-1' || sessionContext.accountId !== 'account-hr') {
  throw new Error('Interview session context must derive from enterprise session.');
}

const queryParams = buildEnterpriseInterviewApiListQuery({
  keyword: '李明',
  status: InterviewStatus.PendingConfirmation,
  method: 'onsite',
});
if (queryParams.get('keyword') !== '李明') {
  throw new Error('Interview query builder must preserve keyword.');
}
if (queryParams.get('status') !== InterviewStatus.PendingConfirmation) {
  throw new Error('Interview query builder must preserve shared-kernel status.');
}
if (queryParams.get('method') !== null) {
  throw new Error('Interview query builder must not invent unsupported method query params.');
}

const detailPromise = getInterviewDetail('interview-20260702-001');
if (!(detailPromise instanceof Promise)) {
  throw new Error('Interview detail accessor must stay async for API integration.');
}

if (getInterviewReadSource() !== 'api' && getInterviewReadSource() !== 'mock') {
  throw new Error('Interview read source must stay within api/mock boundary.');
}

const pendingConfirmationActions = getInterviewActionDescriptors(InterviewStatus.PendingConfirmation);
if (!pendingConfirmationActions.some((item) => item.key === 'cancel_invitation' && item.disabled === false)) {
  throw new Error('Pending confirmation interviews must expose cancel invitation action for adapter execution.');
}
if (!pendingConfirmationActions.some((item) => item.key === 'wait_confirmation' && item.disabledReason === '等待求职者确认')) {
  throw new Error('Pending confirmation interviews must expose wait confirmation placeholder message.');
}

const acceptedActions = getInterviewActionDescriptors(InterviewStatus.Accepted);
if (!acceptedActions.some((item) => item.key === 'mark_passed')) {
  throw new Error('Accepted interviews must expose passed action.');
}
if (!acceptedActions.some((item) => item.key === 'mark_not_passed')) {
  throw new Error('Accepted interviews must expose not passed action.');
}

const pendingInterviewActions = getInterviewActionDescriptors(InterviewStatus.PendingInterview);
if (!pendingInterviewActions.some((item) => item.key === 'mark_passed')) {
  throw new Error('Pending interview records must expose passed action.');
}
if (!pendingInterviewActions.some((item) => item.key === 'mark_not_passed')) {
  throw new Error('Pending interview records must expose not passed action.');
}

const completedActions = getInterviewActionDescriptors(InterviewStatus.Completed);
if (!completedActions.some((item) => item.key === 'mark_passed')) {
  throw new Error('Completed interviews must expose passed action placeholder.');
}
if (!completedActions.some((item) => item.key === 'mark_not_passed')) {
  throw new Error('Completed interviews must expose not passed action placeholder.');
}

for (const reinvitableStatus of [
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
  InterviewStatus.Passed,
  InterviewStatus.NotPassed,
]) {
  if (!isReinvitableInterviewStatus(reinvitableStatus)) {
    throw new Error(`${reinvitableStatus} should be reinvitable.`);
  }

if (!getInterviewActionDescriptors(reinvitableStatus).some((item) => item.key === 'reinvite')) {
    throw new Error(`${reinvitableStatus} must expose reinvite placeholder action.`);
  }
}

if (isExecutableInterviewActionKey('wait_confirmation')) {
  throw new Error('wait_confirmation must stay as non-executable placeholder action.');
}

const markPassedPath = getInterviewActionRequestPath('interview-typecheck-1', 'mark_passed');
if (markPassedPath !== '/enterprise/interviews/interview-typecheck-1/actions/mark-passed') {
  throw new Error('Interview action request path must stay under enterprise interview action contract.');
}

if (!getInterviewActionDescriptors(InterviewStatus.PendingConfirmation).some((item) => item.key === 'cancel_invitation' && item.disabled === false)) {
  throw new Error('Pending confirmation interviews must allow enterprise cancellation.');
}

if (!getInterviewActionDescriptors(InterviewStatus.PendingInterview).some((item) => item.key === 'cancel_invitation' && item.disabled === false)) {
  throw new Error('Pending interview records must allow enterprise cancellation.');
}

const reinviteRequest = buildInterviewActionRequest('interview-typecheck-1', 'reinvite');
if (reinviteRequest.path !== '/enterprise/interviews/interview-typecheck-1/actions/reinvite') {
  throw new Error('Interview reinvite request builder must reuse the shared interview action path.');
}
if (reinviteRequest.method !== 'POST') {
  throw new Error('Interview action request builder must keep POST method.');
}
if (Object.keys(reinviteRequest.body).length !== 0) {
  throw new Error('Interview reinvite request must remain empty-body minimal compatibility until contract lands.');
}

const actionExecutionReadiness = getInterviewActionExecutionReadiness();
if (actionExecutionReadiness.envKey !== 'NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED') {
  throw new Error('Enterprise interview action execution gate must use the documented env key.');
}
if (
  actionExecutionReadiness.canExecute
  && (!actionExecutionReadiness.apiMode || !actionExecutionReadiness.actionApiEnabled)
) {
  throw new Error('Enterprise interview action execution canExecute must require both API mode and action API gate.');
}

if (interviewActionReadinessCopy.waiting !== '等待求职者确认') {
  throw new Error('Enterprise interview action readiness copy must keep waiting placeholder aligned.');
}

if (getInterviewActionSuccessMessage('mark_completed') !== '已通过兼容结果入口完成记录') {
  throw new Error('Enterprise interview complete action must stay marked as compatibility-only feedback.');
}

if (getInterviewActionRefreshWarningMessage('reinvite') !== '已再次发起面试邀约，但列表刷新失败，请稍后重试') {
  throw new Error('Enterprise interview action refresh warning copy must keep reinvite feedback aligned.');
}

const actionPromise = executeEnterpriseInterviewAction(
  {
    interviewId: 'interview-typecheck-1',
    status: InterviewStatus.Completed,
  },
  'mark_passed',
);

if (!(actionPromise instanceof Promise)) {
  throw new Error('Interview action executor must stay async for API integration.');
}

function createInterviewDetailDto(): EnterpriseInterviewDetailDto {
  return {
    interviewId: 'interview-api-001',
    applicationId: 'application-api-001',
    status: InterviewStatus.PendingConfirmation,
    interviewTime: '2026-07-02T09:30:00.000Z',
    interviewMethod: 'online',
    interviewAddress: '腾讯会议',
    contactName: '张婷',
    contactMobile: '138****2201',
    remark: '请提前 10 分钟进入会议。',
    statusHistory: [
      {
        historyId: 'history-1',
        fromStatus: InterviewStatus.PendingConfirmation,
        toStatus: InterviewStatus.PendingConfirmation,
        sourceType: 'platform',
        operatorId: 'platform-agent-1',
        remark: '平台客服协助确认面试状态。',
        createdAt: '2026-07-01T18:20:00.000Z',
      },
    ],
    createdAt: '2026-07-01T18:20:00.000Z',
    updatedAt: '2026-07-01T18:20:00.000Z',
    scheduledAt: '2026-07-02T09:30:00.000Z',
    contactMethod: 'online',
    addressOrLink: '腾讯会议',
    contactPhone: '138****2201',
    job: {
      jobId: 'job-1',
      jobGroupId: 'job-group-1',
      title: '客服专员',
    },
    company: {
      companyId: 'company-1',
      companyName: '暖益科技有限公司',
    },
    candidate: {
      userId: 'user-1',
      name: '李明',
      mobileMasked: '138****2201',
    },
  };
}

function createSession(): EnterpriseSession {
  return {
    account: {
      id: 'account-hr',
      name: '企业 HR',
      phone: '13900000000',
    },
    company: {
      id: 'company-1',
      name: '暖益科技有限公司',
      shortName: '暖益科技',
      authStatus: CompanyAuthStatus.Approved,
    },
    roles: [EnterpriseRoleCode.Hr],
    permissions: [...enterpriseHrPermissions],
    dataScope: EnterpriseDataScope.Self,
  };
}
