import { InterviewStatus, interviewStatusMeta } from '@nuanyi/shared-kernel';
import type { InterviewStatusView } from '@/types/models';

export function getInterviewStatusView(status: InterviewStatus): InterviewStatusView {
  const meta = interviewStatusMeta[status];

  return {
    label: meta.label,
    tone: meta.tone,
    description: meta.description,
    canRespond: status === InterviewStatus.PendingConfirmation,
    isTerminal: meta.isTerminal,
  };
}
