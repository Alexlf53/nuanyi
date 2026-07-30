import { Button, Space, Tooltip } from 'antd';
import type { ButtonProps } from 'antd';

import type { DeliveryActionType, DeliveryRecord } from './delivery-management-adapter';
import { resolveEnterpriseApplicationActionPermission } from '../enterprise-action-permission-facade';

export const applicationActionRowLabels = {
  cancelDetail: '取消投递',
  inviteDetail: '邀约面试',
  inviteList: '邀约',
  markNotSuitableDetail: '不合适',
  markNotSuitableList: '不合适',
  markSuitableDetail: '待定',
  markSuitableList: '待定',
  openDetail: '查看简历',
} as const;

export interface ApplicationActionRowItem {
  danger?: boolean;
  disabled?: boolean;
  label: string;
  loading?: boolean;
  onClick: () => void;
  title?: string;
  type?: ButtonProps['type'];
}

export function buildApplicationActionRowItems({
  copy,
  delivery,
  isBusy,
  onAction,
  onOpenDetail,
}: {
  copy: {
    invite: string;
    cancel: string;
    markNotSuitable: string;
    markSuitable: string;
  };
  delivery: DeliveryRecord;
  isBusy: (deliveryId: string, actionType?: DeliveryActionType) => boolean;
  onAction: (record: DeliveryRecord, actionType: DeliveryActionType) => Promise<void>;
  onOpenDetail?: (record: DeliveryRecord) => Promise<void>;
}): ApplicationActionRowItem[] {
  const actionAvailability = delivery.availableActions;
  const deliveryBusy = isBusy(delivery.deliveryId);
  const markSuitablePermission = resolveEnterpriseApplicationActionPermission(actionAvailability.mark_suitable);
  const markNotSuitablePermission = resolveEnterpriseApplicationActionPermission(actionAvailability.mark_not_suitable);
  const inviteInterviewPermission = resolveEnterpriseApplicationActionPermission(actionAvailability.invite_interview);
  const actions: ApplicationActionRowItem[] = [];

  if (onOpenDetail) {
    actions.push({
      label: applicationActionRowLabels.openDetail,
      onClick: () => void onOpenDetail(delivery),
    });
  }

  actions.push(
    {
      danger: true,
      disabled: !markNotSuitablePermission.enabled || deliveryBusy,
      label: onOpenDetail ? applicationActionRowLabels.markNotSuitableList : applicationActionRowLabels.markNotSuitableDetail,
      loading: isBusy(delivery.deliveryId, 'mark_not_suitable'),
      onClick: () => void onAction(delivery, 'mark_not_suitable'),
      title: markNotSuitablePermission.disabledReason ?? copy.markNotSuitable,
      type: onOpenDetail ? 'link' : undefined,
    },
    {
      disabled: !markSuitablePermission.enabled || deliveryBusy,
      label: onOpenDetail ? applicationActionRowLabels.markSuitableList : applicationActionRowLabels.markSuitableDetail,
      loading: isBusy(delivery.deliveryId, 'mark_suitable'),
      onClick: () => void onAction(delivery, 'mark_suitable'),
      title: markSuitablePermission.disabledReason ?? copy.markSuitable,
      type: onOpenDetail ? 'link' : 'default',
    },
    {
      disabled: !inviteInterviewPermission.enabled || deliveryBusy,
      label: onOpenDetail ? applicationActionRowLabels.inviteList : applicationActionRowLabels.inviteDetail,
      loading: isBusy(delivery.deliveryId, 'invite_interview'),
      onClick: () => void onAction(delivery, 'invite_interview'),
      title: inviteInterviewPermission.disabledReason ?? copy.invite,
      type: onOpenDetail ? 'link' : 'primary',
    },
  );

  return actions;
}

export function ApplicationActionRow({
  actions,
  variant = 'list',
}: {
  actions: ApplicationActionRowItem[];
  variant?: 'drawer' | 'list';
}) {
  if (variant === 'drawer') {
    return (
      <div className="enterprise-delivery-drawer-actions">
        {actions.map((action) => renderActionButton(action))}
      </div>
    );
  }

  return (
    <Space className="enterprise-delivery-action-row" size={0} wrap>
      {actions.map((action) => renderActionButton(action))}
    </Space>
  );
}

function renderActionButton(action: ApplicationActionRowItem) {
  const button = (
    <Button
      danger={action.danger}
      disabled={action.disabled}
      loading={action.loading}
      onClick={action.onClick}
      type={action.type ?? 'link'}
    >
      {action.label}
    </Button>
  );

  return (
    <Tooltip key={action.label} title={action.title}>
      {button}
    </Tooltip>
  );
}
