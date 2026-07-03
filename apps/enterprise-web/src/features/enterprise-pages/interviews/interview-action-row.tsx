import { Button, Tooltip } from 'antd';
import type { ReactNode } from 'react';

import type {
  InterviewActionDescriptor,
  InterviewRecord,
} from './interview-management-adapter';
import { buildEnterpriseActionStateKey } from '../action-state-key';

export function InterviewActionRow(input: {
  actions: InterviewActionDescriptor[];
  interviewId: string;
  runningActionKey?: string;
  onExecute: (interviewId: string, action: InterviewActionDescriptor) => Promise<void>;
  prefix?: ReactNode;
}) {
  return (
    <div className="enterprise-interview-action-row">
      {input.prefix}
      {input.actions.map((action) => (
        <Tooltip key={action.key} title={action.disabledReason}>
          <Button
            type={action.type ?? 'default'}
            danger={action.danger}
            disabled={action.disabled || Boolean(input.runningActionKey)}
            loading={input.runningActionKey === buildInterviewActionStateKey(input.interviewId, action)}
            onClick={() => void input.onExecute(input.interviewId, action)}
          >
            {action.label}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}

export function buildInterviewActionStateKey(
  interviewId: InterviewRecord['interviewId'],
  action: InterviewActionDescriptor,
) {
  return buildEnterpriseActionStateKey(interviewId, action.key);
}
