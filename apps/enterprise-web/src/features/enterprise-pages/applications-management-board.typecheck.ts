import { ApplicationStatus, applicationStatusMeta, InterviewStatus } from '@nuanyi/shared-kernel';

import {
  type DeliveryActionType,
  buildEnterpriseDeliveryApiListQuery,
  buildDeliveryActionRequest,
  deliveryActionReadinessCopy,
  deliveryHighestEducationOptions,
  deliveryResumeFieldLabels,
  getDeliveryDisplayStatus,
  getDeliveryActionAvailability,
  getDeliveryActionExecutionReadiness,
  getDeliveryActionRefreshWarningMessage,
  getDeliveryActionRequestPath,
  getDeliveryActionSuccessMessage,
  getInterviewStatusLabelForDisplay,
  getVisibleDeliveryStatuses,
  deliveryWorkYearsOptions,
  deliveryStatusMeta,
  normalizeDeliveryHighestEducation,
  normalizeDeliveryWorkYears,
  resolveDeliveryStatusMeta,
  mapEnterpriseApplicationDtoForTypecheck,
} from './applications/delivery-management-adapter';

const mappedDelivery = mapEnterpriseApplicationDtoForTypecheck({
  applicationId: 'application-typecheck-1',
  job: {
    jobId: 'job-typecheck-1',
    jobGroupId: 'job-group-typecheck-1',
    title: '客服专员',
  },
  company: {
    companyId: 'company-typecheck-1',
    companyName: '暖益服务中心',
  },
  resumeSummary: {
    userId: 'user-typecheck-1',
    name: '林小暖',
    mobileMasked: '138****5678',
    highestEducation: '大专',
    workYears: '1-3年',
    jobExpectationTitle: '客服',
    cities: ['杭州市'],
  },
  status: ApplicationStatus.Submitted,
  statusSource: 'enterprise',
  submittedAt: '2026-07-01T09:00:00.000Z',
  updatedAt: '2026-07-01T09:30:00.000Z',
  availableActions: [
    { action: 'mark_suitable', enabled: false, disabledReason: 'API 显式禁用' },
    { action: 'mark_not_suitable', enabled: true },
    { action: 'invite_interview', enabled: false, disabledReason: 'API 显式禁用邀约' },
  ],
  resumeSnapshot: {
    resumeId: 'resume-typecheck-1',
    userId: 'user-typecheck-1',
    name: '林小暖',
    mobileMasked: '138****5678',
    basicInfo: {
      name: '林小暖',
      mobileMasked: '138****5678',
      highestEducation: '大专',
      workYears: '1-3年',
    },
    disabilityInfo: {
      disabilityType: '听力残疾',
      disabilityLevel: '四级',
      disabilityAuthStatus: '残疾证审核通过',
    },
    jobExpectations: [
      {
        expectationId: 'expectation-typecheck-1',
        title: '客服',
        cities: ['杭州市'],
        salaryExpectation: '6000 - 8000 元/月',
      },
    ],
    experienceSummary: {
      educationExperiences: [{ school: '杭州职业技术学院', degree: '大专', major: '电子商务' }],
      workExperiences: [{ company: '暖益服务中心', title: '客服', description: '处理线上工单' }],
      skills: ['在线客服'],
    },
    accessibilityTags: ['接受听障'],
    completenessScore: 100,
    missingRequiredFields: [],
    updatedAt: '2026-07-01T09:00:00.000Z',
  },
  statusHistory: [
    {
      historyId: 'history-typecheck-1',
      toStatus: ApplicationStatus.Submitted,
      sourceType: 'system',
      remark: '求职者投递',
      createdAt: '2026-07-01T09:00:00.000Z',
    },
  ],
});


const apiQuery = buildEnterpriseDeliveryApiListQuery({
  jobTitle: '客服',
  candidateName: '林小暖',
  status: ApplicationStatus.Submitted,
  resumeExperience: '1-3年',
  resumeEducation: '大专',
  page: 2,
  pageSize: 20,
});

if (apiQuery.get('jobTitle') !== '客服' || apiQuery.get('candidateName') !== '林小暖') {
  throw new Error('Enterprise delivery API query must keep jobTitle and candidateName keys.');
}

if (apiQuery.get('status') !== ApplicationStatus.Submitted) {
  throw new Error('Enterprise delivery API query must keep status key.');
}

if (apiQuery.get('resumeExperience') !== '1-3年' || apiQuery.get('experience') !== '1-3年') {
  throw new Error('Enterprise delivery API query must keep resumeExperience and compatible experience keys.');
}

if (apiQuery.get('resumeEducation') !== '大专' || apiQuery.get('education') !== '大专') {
  throw new Error('Enterprise delivery API query must keep resumeEducation and compatible education keys.');
}

if (deliveryResumeFieldLabels.resumeEducation !== '最高学历') {
  throw new Error('Enterprise delivery resume education label must align to 最高学历.');
}

if (deliveryResumeFieldLabels.resumeExperience !== '工作年限') {
  throw new Error('Enterprise delivery resume experience label must align to 工作年限.');
}

const requiredEducationOptions = ['初中及以下', '中专/中技', '高中', '大专', '本科', '硕士', '博士'] as const;

if (deliveryHighestEducationOptions.length !== requiredEducationOptions.length) {
  throw new Error('Enterprise delivery highest education options must keep the full field-dictionary set.');
}

for (const option of requiredEducationOptions) {
  if (!deliveryHighestEducationOptions.includes(option)) {
    throw new Error(`Enterprise delivery highest education options must include ${option}.`);
  }
}

if (deliveryHighestEducationOptions.includes('高中/中专' as never) || deliveryHighestEducationOptions.includes('硕士及以上' as never)) {
  throw new Error('Enterprise delivery highest education options must not keep legacy education labels.');
}

if (deliveryHighestEducationOptions.includes('不限' as never)) {
  throw new Error('Enterprise delivery highest education filter options must not include 不限.');
}

if (deliveryWorkYearsOptions.includes('不限' as never)) {
  throw new Error('Enterprise delivery work years filter options must not include 不限.');
}

if (normalizeDeliveryHighestEducation('高中/中专') !== '中专/中技') {
  throw new Error('Legacy 高中/中专 must normalize to 中专/中技 before enterprise rendering.');
}

if (normalizeDeliveryHighestEducation('硕士及以上') !== '硕士') {
  throw new Error('Legacy 硕士及以上 must normalize to 硕士 before enterprise rendering.');
}

if (normalizeDeliveryWorkYears('3年') !== '1-3年') {
  throw new Error('Numeric work years must normalize to the enterprise work years bucket.');
}

if (normalizeDeliveryWorkYears('11年') !== '10年以上') {
  throw new Error('Long work years must normalize to 10年以上 bucket.');
}

if (apiQuery.get('page') !== '2' || apiQuery.get('pageSize') !== '20') {
  throw new Error('Enterprise delivery API query must keep page and pageSize keys.');
}

if (deliveryStatusMeta[ApplicationStatus.Submitted].label !== '已投递') {
  throw new Error('Delivery status labels must stay aligned with shared-kernel ApplicationStatus meta.');
}

if (resolveDeliveryStatusMeta(ApplicationStatus.ContinueProcessing).label !== applicationStatusMeta[ApplicationStatus.Viewed].label) {
  throw new Error('Legacy continue_processing must resolve to a visible delivery status meta before rendering.');
}

if (mappedDelivery.maskedMobile !== '138****5678') {
  throw new Error('Enterprise delivery view model must keep mobile masked.');
}

if (mappedDelivery.availableActions.mark_suitable.enabled) {
  throw new Error('API availableActions must override local fallback when explicitly disabling mark_suitable.');
}

if (!mappedDelivery.availableActions.mark_not_suitable.enabled) {
  throw new Error('API availableActions must override local fallback when explicitly enabling mark_not_suitable.');
}

const mappedDeliveryJson = JSON.stringify(mappedDelivery);

if (mappedDeliveryJson.includes('13812345678')) {
  throw new Error('Enterprise delivery view model must not expose raw mobile numbers.');
}

if (mappedDeliveryJson.includes('330106199001011234')) {
  throw new Error('Enterprise delivery view model must not expose identity numbers.');
}

if (mappedDeliveryJson.includes('disabilityCertificateNumber')) {
  throw new Error('Enterprise delivery view model must not include disability certificate numbers.');
}

const suitableActions = getDeliveryActionAvailability(ApplicationStatus.Submitted);

if (!suitableActions.mark_suitable.enabled) {
  throw new Error('Submitted deliveries should allow mark_suitable in enterprise UI preparation layer.');
}

if (!suitableActions.mark_not_suitable.enabled) {
  throw new Error('Submitted deliveries should allow mark_not_suitable in enterprise UI preparation layer.');
}

if (!suitableActions.invite_interview.enabled) {
  throw new Error('Submitted deliveries should allow invite_interview in enterprise UI preparation layer.');
}

const continueProcessingActions = getDeliveryActionAvailability(ApplicationStatus.ContinueProcessing);

if (continueProcessingActions.mark_suitable.enabled) {
  throw new Error('Legacy continue_processing must not remain a new mark_suitable action target.');
}

if (continueProcessingActions.invite_interview.enabled) {
  throw new Error('Legacy continue_processing must not remain a new invite_interview action target.');
}

const interviewInvitedActions = getDeliveryActionAvailability(ApplicationStatus.InterviewInvited);

if (interviewInvitedActions.invite_interview.enabled) {
  throw new Error('Interview invited deliveries must not expose invite_interview again before interview API is ready.');
}

const actionTypes: DeliveryActionType[] = ['mark_viewed', 'mark_suitable', 'mark_not_suitable', 'cancel', 'invite_interview'];

for (const actionType of actionTypes) {
  const requestPath = getDeliveryActionRequestPath('delivery-typecheck-1', actionType);
  if (!requestPath.startsWith('/enterprise/applications/delivery-typecheck-1/actions/')) {
    throw new Error('Delivery action request paths must stay under enterprise application action contract.');
  }

  const requestConfig = buildDeliveryActionRequest('delivery-typecheck-1', actionType);
  if (requestConfig.path !== requestPath) {
    throw new Error('Delivery action request builder must reuse the shared enterprise action request path.');
  }
  if (requestConfig.method !== 'POST') {
    throw new Error('Delivery action request builder must keep POST method.');
  }
}

const actionExecutionReadiness = getDeliveryActionExecutionReadiness();

if (actionExecutionReadiness.envKey !== 'NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED') {
  throw new Error('Enterprise delivery action execution gate must use the documented env key.');
}

if (
  actionExecutionReadiness.canExecute
  && (!actionExecutionReadiness.apiMode || !actionExecutionReadiness.actionApiEnabled)
) {
  throw new Error('Enterprise delivery action execution canExecute must require both API mode and action API gate.');
}

if (deliveryActionReadinessCopy.invite !== '当前暂不能发起面试邀约') {
  throw new Error('Enterprise delivery action readiness copy must stay aligned with the current safe invite wording.');
}

if (deliveryActionReadinessCopy.markViewed !== '当前暂不能标记为已查看') {
  throw new Error('Enterprise delivery action readiness copy must stay aligned with the current viewed wording.');
}

if (deliveryActionReadinessCopy.cancel !== '当前暂不能取消该投递') {
  throw new Error('Enterprise delivery action readiness copy must stay aligned with the current cancel wording.');
}

if (deliveryActionReadinessCopy.markSuitable !== '当前暂不能处理该状态') {
  throw new Error('Enterprise delivery action readiness copy must stay aligned with the current safe status wording.');
}

if (getDeliveryActionSuccessMessage('mark_suitable') !== '已标记为合适，请继续跟进后续安排。') {
  throw new Error('Enterprise delivery action success copy must keep mark_suitable feedback aligned.');
}

if (getDeliveryActionSuccessMessage('mark_viewed') !== '已标记为企业已查看。') {
  throw new Error('Enterprise delivery action success copy must keep mark_viewed feedback aligned.');
}

if (getDeliveryActionSuccessMessage('cancel') !== '已取消该投递。') {
  throw new Error('Enterprise delivery action success copy must keep cancel feedback aligned.');
}

if (getDeliveryActionRefreshWarningMessage('invite_interview') !== '已发起面试邀约，但列表刷新失败，请稍后重试') {
  throw new Error('Enterprise delivery action refresh warning copy must keep invite_interview feedback aligned.');
}

if (getInterviewStatusLabelForDisplay(ApplicationStatus.InterviewPendingUser) !== '待确认') {
  throw new Error('InterviewPendingUser should be displayed via interview status label, not legacy application status label.');
}

if (getInterviewStatusLabelForDisplay(ApplicationStatus.InterviewAccepted) !== '待面试') {
  throw new Error('InterviewAccepted should be grouped into 待面试 on enterprise applications.');
}

if (getInterviewStatusLabelForDisplay(ApplicationStatus.InterviewCompleted) !== '待面试') {
  throw new Error('InterviewCompleted should be grouped into 待面试 on enterprise applications until result is written back.');
}

if (getInterviewStatusLabelForDisplay(InterviewStatus.PendingInterview) !== '待面试') {
  throw new Error('PendingInterview should stay within 待面试 group on enterprise applications.');
}

if (getInterviewStatusLabelForDisplay(InterviewStatus.Passed) !== '通过') {
  throw new Error('Passed interviews must show as 通过 on enterprise applications.');
}

if (getInterviewStatusLabelForDisplay(InterviewStatus.NotPassed) !== '未通过') {
  throw new Error('NotPassed interviews must show as 未通过 on enterprise applications.');
}

if (getInterviewStatusLabelForDisplay(InterviewStatus.Cancelled) !== '异常') {
  throw new Error('Cancelled interviews must show as 异常 on enterprise applications.');
}

const visibleDeliveryStatuses = getVisibleDeliveryStatuses();
const hasVisibleStatus = (status: ApplicationStatus) => visibleDeliveryStatuses.some((value) => value === status);

const forbiddenEnterpriseLeadPoolStatusTokens = [
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
  '待分配',
  '待跟进',
  '跟进中',
  '已完单',
] as const;

for (const token of forbiddenEnterpriseLeadPoolStatusTokens) {
  if (JSON.stringify(visibleDeliveryStatuses).includes(token)) {
    throw new Error(`Enterprise visible delivery statuses must not leak platform lead pool token ${token}.`);
  }
}

if (!hasVisibleStatus(ApplicationStatus.Submitted)) {
  throw new Error('Enterprise visible delivery statuses must keep submitted as a match status filter option.');
}

if (!hasVisibleStatus(ApplicationStatus.InterviewInvited)) {
  throw new Error('Enterprise visible delivery statuses must keep interview_invited as a match status filter option.');
}

if (hasVisibleStatus(ApplicationStatus.ContinueProcessing)) {
  throw new Error('Enterprise visible delivery statuses must not expose continue_processing as a current match status option.');
}

if (hasVisibleStatus(ApplicationStatus.CompanyTimeout)) {
  throw new Error('Enterprise visible delivery statuses must not expose company_timeout as a current match status option.');
}

if (hasVisibleStatus(ApplicationStatus.InviteTimeout)) {
  throw new Error('Enterprise visible delivery statuses must not expose invite_timeout as a current match status option.');
}

if (hasVisibleStatus(ApplicationStatus.PlatformFollowing)) {
  throw new Error('Enterprise visible delivery statuses must not expose platform_following as a current match status option.');
}

if (hasVisibleStatus(ApplicationStatus.InterviewPendingUser)) {
  throw new Error('Enterprise visible delivery statuses must not expose interview_pending_user as a current match status option.');
}

if (getDeliveryDisplayStatus(ApplicationStatus.PlatformFollowing) !== ApplicationStatus.Viewed) {
  throw new Error('Platform-following read model should fall back to viewed for enterprise-visible match status display.');
}

if (getDeliveryDisplayStatus(ApplicationStatus.CompanyTimeout) !== ApplicationStatus.Viewed) {
  throw new Error('Company-timeout read model should fall back to viewed for enterprise-visible match status display.');
}

if (getDeliveryDisplayStatus(ApplicationStatus.InterviewAccepted) !== ApplicationStatus.InterviewInvited) {
  throw new Error('Legacy interview acceptance must continue to display as interview_invited in enterprise match status.');
}
