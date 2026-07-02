'use client';

import { Tag, Tooltip, Typography } from 'antd';
import type { ReactNode } from 'react';
import type { StatusTone } from '@nuanyi/shared-kernel';

const { Text } = Typography;

export const ADMIN_STATUS_BADGE_COMPONENT = 'AdminStatusBadge' as const;

export type AdminStatusBadgeTone = StatusTone;

export type AdminStatusBadgeMeta = {
  label: ReactNode;
  tone?: AdminStatusBadgeTone;
  description?: ReactNode;
};

type AdminStatusBadgeProps = AdminStatusBadgeMeta & {
  strong?: boolean;
  variant?: 'dot' | 'tag';
};

const dotClassByTone: Record<AdminStatusBadgeTone, string> = {
  default: 'admin-status-dot-muted',
  info: 'admin-status-dot-pending',
  success: 'admin-status-dot-approved',
  warning: 'admin-status-dot-pending',
  danger: 'admin-status-dot-rejected',
  muted: 'admin-status-dot-muted',
};

const tagColorByTone: Record<AdminStatusBadgeTone, string | undefined> = {
  default: undefined,
  info: 'blue',
  success: 'green',
  warning: 'gold',
  danger: 'red',
  muted: undefined,
};

function renderContent({
  label,
  tone = 'default',
  strong = false,
  variant = 'dot',
}: Omit<AdminStatusBadgeProps, 'description'>) {
  if (variant === 'tag') {
    return <Tag color={tagColorByTone[tone]}>{label}</Tag>;
  }

  return (
    <span className="admin-status-text" data-admin-status-badge={ADMIN_STATUS_BADGE_COMPONENT}>
      <span className={`admin-status-dot ${dotClassByTone[tone]}`} aria-hidden="true" />
      {strong ? <Text strong>{label}</Text> : <span>{label}</span>}
    </span>
  );
}

export function AdminStatusBadge({
  description,
  label,
  tone = 'default',
  strong = false,
  variant = 'dot',
}: AdminStatusBadgeProps) {
  const content = renderContent({ label, tone, strong, variant });

  if (!description) {
    return content;
  }

  return <Tooltip title={description}>{content}</Tooltip>;
}
