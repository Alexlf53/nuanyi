import { InterviewStatus as SharedInterviewStatus, interviewStatusMeta, type StatusMeta } from '@nuanyi/shared-kernel';
import type { InterviewStatus, InterviewStatusView } from '@/types/models';

const miniappInterviewStatusMeta: Record<InterviewStatus, StatusMeta> = interviewStatusMeta;

export function getInterviewStatusView(status: InterviewStatus): InterviewStatusView {
  const meta = miniappInterviewStatusMeta[status];

  return {
    label: meta.label,
    tone: meta.tone,
    description: meta.description,
    canRespond: status === SharedInterviewStatus.PendingConfirmation,
    isTerminal: meta.isTerminal,
  };
}
