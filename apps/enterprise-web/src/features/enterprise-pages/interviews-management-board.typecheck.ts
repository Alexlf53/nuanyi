import { InterviewStatus, interviewStatusLabelMap } from '@nuanyi/shared-kernel';

import {
  getInterviewActionDescriptors,
  getInterviewStatusPresentation,
  interviewStatusOptions,
  isReinvitableInterviewStatus,
  listInterviewRecords,
} from './interviews/interview-management-adapter';

const allStatuses = Object.values(InterviewStatus);

if (interviewStatusOptions.length !== allStatuses.length) {
  throw new Error('Interview status filter options must cover all shared-kernel interview statuses.');
}

for (const status of allStatuses) {
  const option = interviewStatusOptions.find((item) => item.value === status);
  if (!option) {
    throw new Error(`Interview status option missing for ${status}.`);
  }
  if (option.label !== interviewStatusLabelMap[status]) {
    throw new Error(`Interview status option label must come from shared-kernel for ${status}.`);
  }

  const presentation = getInterviewStatusPresentation(status);
  if (presentation.label !== interviewStatusLabelMap[status]) {
    throw new Error(`Interview presentation label must match shared-kernel for ${status}.`);
  }
}

const listedStatuses = new Set(listInterviewRecords().map((item) => item.status));

for (const status of allStatuses) {
  if (!listedStatuses.has(status)) {
    throw new Error(`Interview mock data must include status ${status} for display coverage.`);
  }
}

const pendingConfirmationActions = getInterviewActionDescriptors(InterviewStatus.PendingConfirmation);
if (!pendingConfirmationActions.some((item) => item.key === 'cancel_invitation' && item.disabledReason === '待 API 接入')) {
  throw new Error('Pending confirmation interviews must expose cancel invitation prepare-only action.');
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
