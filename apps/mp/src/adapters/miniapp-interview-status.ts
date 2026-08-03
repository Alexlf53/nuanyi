import { InterviewStatus as SharedInterviewStatus, interviewStatusMeta } from '@nuanyi/shared-kernel';
import type { ApplicationStatusTone, InterviewStatus, InterviewStatusView } from '@/types/models';

export function getInterviewStatusView(status: InterviewStatus): InterviewStatusView {
  const meta = interviewStatusMeta[status as SharedInterviewStatus];

  return {
    label: meta.label,
    tone: meta.tone as ApplicationStatusTone,
    description: meta.description,
    canRespond: status === SharedInterviewStatus.PendingConfirmation,
    isTerminal: meta.isTerminal,
  };
}
