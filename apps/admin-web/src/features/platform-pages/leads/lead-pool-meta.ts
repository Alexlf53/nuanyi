import {
  ApplicationStatus,
  InterviewStatus,
  applicationStatusMeta,
  interviewStatusMeta,
} from '@nuanyi/shared-kernel';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';
import type {
  DeliveryStatus,
  LeadPoolCompletionReason,
  LeadPoolInterviewStatus,
  LeadPoolSource,
  LeadPoolStatus,
} from './lead-pool-contract';

export const leadPoolWorkflowStatuses = [
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
] as const satisfies readonly LeadPoolStatus[];

export const leadStatusBadgeMetaMap: Record<LeadPoolStatus, AdminStatusBadgeMeta> = {
  pending_assignment: {
    label: '待分配',
    tone: 'info',
    description: 'MVP 简历匹配线索主状态：未分配线索等待平台分配客服。',
  },
  pending_follow: {
    label: '待跟进',
    tone: 'warning',
    description: 'MVP 简历匹配线索主状态：线索已分配，等待客服跟进。',
  },
  following: {
    label: '跟进中',
    tone: 'info',
    description: 'MVP 简历匹配线索主状态：客服已录入跟进内容，可继续追加跟进。',
  },
  completed: {
    label: '已完结',
    tone: 'success',
    description: 'MVP 简历匹配线索主状态：线索已完结，完单原因单独存储。',
  },
};

export const leadStatusLabelMap: Record<LeadPoolStatus, string> = {
  pending_assignment: String(leadStatusBadgeMetaMap.pending_assignment.label),
  pending_follow: String(leadStatusBadgeMetaMap.pending_follow.label),
  following: String(leadStatusBadgeMetaMap.following.label),
  completed: String(leadStatusBadgeMetaMap.completed.label),
};

export const deliveryStatusLabelMap: Record<DeliveryStatus, string> = Object.fromEntries(
  Object.values(ApplicationStatus).map((status) => [status, applicationStatusMeta[status].label]),
) as Record<DeliveryStatus, string>;

export const interviewStatusLabelMap: Record<LeadPoolInterviewStatus, string> = Object.fromEntries(
  Object.values(InterviewStatus).map((status) => [status, interviewStatusMeta[status].label]),
) as Record<LeadPoolInterviewStatus, string>;

export const leadSourceLabelMap: Record<LeadPoolSource, string> = {
  candidate_apply: '求职者投递',
  enterprise_invite: '企业邀约',
  miniapp_delivery: '小程序投递',
  platform_record: '平台代录',
  operation_recommend: '运营推荐',
};

export type LeadPoolActionKey = 'assign' | 'reassign' | 'followup' | 'complete' | 'overrideStatus' | 'view';

export const leadPoolActionMatrix: Record<LeadPoolStatus, readonly LeadPoolActionKey[]> = {
  pending_assignment: ['assign', 'overrideStatus', 'view'],
  pending_follow: ['reassign', 'followup', 'overrideStatus', 'view'],
  following: ['followup', 'complete', 'overrideStatus', 'view'],
  completed: ['overrideStatus', 'view'],
};

export const leadPoolCompletionReasonLabelMap: Record<LeadPoolCompletionReason, string> = {
  candidate_not_interested: '求职者暂不考虑',
  company_not_match: '企业反馈不匹配',
  position_closed: '职位已关闭',
  other: '其他原因',
};
