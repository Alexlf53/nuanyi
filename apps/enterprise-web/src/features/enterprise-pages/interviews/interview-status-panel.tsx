import { Badge, Space, Tag, Typography } from 'antd';
import type { ReactNode } from 'react';

import {
  getInterviewStatusPresentation,
  type InterviewRecord,
} from './interview-management-adapter';

export function InterviewStatusPanel(input: {
  status: InterviewRecord['status'];
  description?: ReactNode;
  latestNote?: ReactNode;
  variant?: 'compact' | 'detail' | 'title';
}) {
  const presentation = getInterviewStatusPresentation(input.status);
  const description = input.description ?? presentation.description;
  const statusBadge = <Badge status={presentation.badgeStatus} text={presentation.label} />;

  if (input.variant === 'title') {
    return <Tag color={presentation.tagColor}>{presentation.label}</Tag>;
  }

  if (input.variant === 'compact') {
    return statusBadge;
  }

  return (
    <Space className="enterprise-interview-status-panel" direction="vertical" size={6}>
      {statusBadge}
      <Typography.Text type="secondary">{description}</Typography.Text>
      {input.latestNote ? (
        <Typography.Text className="enterprise-interview-status-note">
          {input.latestNote}
        </Typography.Text>
      ) : null}
    </Space>
  );
}
