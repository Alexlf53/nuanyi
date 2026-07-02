export type InterviewAction = 'accept' | 'reject';

export function getInterviewActionButtonText(action: InterviewAction, submittingAction: InterviewAction | '') {
  if (submittingAction !== action) {
    return action === 'accept' ? '接受面试' : '拒绝面试';
  }

  return action === 'accept' ? '正在接受...' : '正在拒绝...';
}

export function getInterviewActionSyncText(action: InterviewAction | '') {
  return action === 'accept' ? '正在提交接受反馈' : '正在提交拒绝反馈';
}
