import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';
import type { OfficialLeadCompletionReason, OfficialLeadSource, OfficialLeadStatus } from './official-leads-contract';

export const officialLeadStatuses = [
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
] as const satisfies readonly OfficialLeadStatus[];

export const officialLeadStatusMetaMap: Record<OfficialLeadStatus, AdminStatusBadgeMeta> = {
  pending_assignment: { label: '待分配', tone: 'info', description: '官网线索待分配。' },
  pending_follow: { label: '待跟进', tone: 'warning', description: '官网线索已分配，等待首次跟进。' },
  following: { label: '跟进中', tone: 'info', description: '官网线索已开始跟进。' },
  completed: { label: '已完单', tone: 'success', description: '官网线索已完成处理。' },
};

export const officialLeadStatusLabelMap: Record<OfficialLeadStatus, string> = {
  pending_assignment: '待分配',
  pending_follow: '待跟进',
  following: '跟进中',
  completed: '已完单',
};

export const officialLeadSourceLabelMap: Record<OfficialLeadSource, string> = {
  official_website_contact: '官网联系我们',
};

export const officialLeadCompletionReasonLabelMap: Record<OfficialLeadCompletionReason, string> = {
  information_verified: '信息已核实',
  duplicate_submission: '重复提交',
  not_reachable: '暂未联系上',
  other: '其他原因',
};

export type OfficialLeadActionKey = 'assign' | 'reassign' | 'followup' | 'complete' | 'view';

export const officialLeadActionMatrix: Record<OfficialLeadStatus, readonly OfficialLeadActionKey[]> = {
  pending_assignment: ['assign', 'view'],
  pending_follow: ['reassign', 'followup', 'view'],
  following: ['followup', 'complete', 'view'],
  completed: ['view'],
};
