import { Button, Tooltip } from 'antd';
import type { ReactNode } from 'react';

import type {
  InterviewActionDescriptor,
  InterviewRecord,
} from './interview-management-adapter';
import { buildEnterpriseActionStateKey } from '../action-state-key';
import { resolveEnterpriseInterviewActionPermission } from '../enterprise-action-permission-facade';

export function InterviewActionRow(input: {
  actions: InterviewActionDescriptor[];
  interviewId: string;
  runningActionKey?: string;
  onExecute: (interviewId: string, action: InterviewActionDescriptor) => Promise<void>;
  prefix?: ReactNode;
  variant?: 'footer' | 'list';
}) {
  return (
    <div className={input.variant === 'footer' ? 'enterprise-delivery-drawer-footer-actions' : 'enterprise-interview-action-row'}>
      {input.prefix}
      {input.actions.map((action) => {
        const permission = resolveEnterpriseInterviewActionPermission(action);

        return (
          <Tooltip key={action.key} title={permission.disabledReason}>
            <Button
              type={input.variant === 'footer' ? 'primary' : 'link'}
              danger={action.danger}
              disabled={!permission.enabled || Boolean(input.runningActionKey)}
              loading={input.runningActionKey === buildInterviewActionStateKey(input.interviewId, action)}
              onClick={() => void input.onExecute(input.interviewId, action)}
            >
              {action.label}
            </Button>
          </Tooltip>
        );
      })}
    </div>
  );
}

export function buildInterviewActionStateKey(
  interviewId: InterviewRecord['interviewId'],
  action: InterviewActionDescriptor,
) {
  return buildEnterpriseActionStateKey(interviewId, action.key);
}
