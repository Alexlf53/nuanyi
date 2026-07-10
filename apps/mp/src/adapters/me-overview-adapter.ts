import { loadRecordDataWithState } from './application-adapter';
import { loadMessagesWithState } from './message-adapter';
import { getProfileOverview, loadProfileOverviewWithCertificationStatus } from './profile-adapter';
import { loadCurrentResume } from './resume-adapter';
import type { ApplicationRecord, ProfileOverview, ProfileTodoSummary, ProfileTodoSummaryItem, ResumeCenterViewModel } from '@/types/models';

function buildResumeItem(profile: ProfileOverview, resume?: ResumeCenterViewModel): ProfileTodoSummaryItem {
  const score = resume?.completion.score ?? profile.resumeCompleteness;
  const missingItems = resume?.completion.missingItems ?? [];
  const complete = missingItems.length === 0 && score >= 90;

  return {
    id: 'resume',
    title: '简历完整度',
    value: `${score}%`,
    description: complete ? '在线简历和附件状态已较完整' : `还需补齐：${missingItems.slice(0, 2).join('、') || '关键资料'}`,
    tone: complete ? 'success' : 'warning',
    actionText: complete ? '查看简历' : '去完善',
    target: { type: 'resume' }
  };
}

function buildApplicationItem(records: ApplicationRecord[]): ProfileTodoSummaryItem {
  const latest = records[0];

  return {
    id: 'applications',
    title: '投递进度',
    value: `${records.length} 条`,
    description: latest ? `${latest.job.title}：${latest.statusText}` : '暂无投递记录，可先浏览合适职位',
    tone: records.length > 0 ? 'info' : 'muted',
    actionText: records.length > 0 ? '看记录' : '去查看',
    target: { type: 'records', tab: '投递' }
  };
}

function buildInterviewItem(records: ApplicationRecord[]): ProfileTodoSummaryItem {
  const pendingConfirm = records.filter((item) => item.interview?.status === 'pending_confirmation').length;
  const pendingInterview = records.filter((item) => ['accepted', 'pending_interview', 'completed'].includes(item.interview?.status ?? '')).length;
  const resultCount = records.filter((item) => ['passed', 'not_passed', 'rejected', 'cancelled', 'expired'].includes(item.interview?.status ?? '')).length;

  return {
    id: 'interviews',
    title: '面试安排',
    value: pendingConfirm > 0 ? `${pendingConfirm} 待确认` : `${records.length} 条`,
    description: pendingConfirm > 0
      ? '有面试邀约需要接受或拒绝'
      : pendingInterview > 0
        ? `${pendingInterview} 场待面试，请按安排准备`
        : resultCount > 0
          ? `${resultCount} 条面试结果可查看`
          : '暂无面试安排',
    tone: pendingConfirm > 0 ? 'warning' : records.length > 0 ? 'info' : 'muted',
    actionText: pendingConfirm > 0 ? '去确认' : '看面试',
    target: { type: 'records', tab: '面试' }
  };
}

function buildMessageItem(unreadCount: number): ProfileTodoSummaryItem {
  return {
    id: 'messages',
    title: '站内消息',
    value: unreadCount > 0 ? `${unreadCount} 未读` : '无未读',
    description: unreadCount > 0 ? '有新的投递或面试消息待查看' : '暂无新的站内消息',
    tone: unreadCount > 0 ? 'warning' : 'success',
    actionText: '看消息',
    target: { type: 'messages' }
  };
}

function buildCertificationItem(profile: ProfileOverview): ProfileTodoSummaryItem {
  return {
    id: 'certification',
    title: '认证状态',
    value: profile.disabilityAuthStatus,
    description: profile.disabilityCertificationEntry.pendingCopy,
    tone: profile.disabilityAuthStatusTone,
    actionText: profile.disabilityCertificationEntry.actionText,
    target: profile.disabilityCertificationEntry.target
  };
}

export function createProfileTodoSummary(
  profile: ProfileOverview,
  records: ApplicationRecord[],
  messages: { unreadCount: number },
  resume?: ResumeCenterViewModel,
  notice?: string
): ProfileTodoSummary {
  const interviewRecords = records.filter((item) => item.interview);

  return {
    title: '今日待办',
    description: '优先处理会影响投递和面试进展的事项。',
    notice,
    items: [
      buildApplicationItem(records),
      buildInterviewItem(interviewRecords),
      buildMessageItem(messages.unreadCount),
      buildCertificationItem(profile),
      buildResumeItem(profile, resume)
    ]
  };
}

export function getProfileTodoSummary(): ProfileTodoSummary {
  const overview = getProfileOverview();

  return createProfileTodoSummary(overview.profile, [], { unreadCount: 0 });
}

export async function loadProfileTodoSummary(): Promise<ProfileTodoSummary> {
  const [overviewResult, recordResult, messageResult, resumeResult] = await Promise.allSettled([
    loadProfileOverviewWithCertificationStatus(),
    loadRecordDataWithState(),
    loadMessagesWithState(),
    loadCurrentResume()
  ]);
  const overview = overviewResult.status === 'fulfilled' ? overviewResult.value : getProfileOverview();
  const records = recordResult.status === 'fulfilled' ? recordResult.value.data.applicationScene.items : [];
  const unreadCount = messageResult.status === 'fulfilled'
    ? messageResult.value.data.items.filter((item) => item.unread).length
    : 0;
  const notice = [recordResult, messageResult, resumeResult]
    .some((item) => item.status === 'rejected')
    ? '部分信息暂时没有同步成功，可稍后刷新。'
    : undefined;

  return createProfileTodoSummary(
    overview.profile,
    records,
    { unreadCount },
    resumeResult.status === 'fulfilled' ? resumeResult.value : undefined,
    notice
  );
}
