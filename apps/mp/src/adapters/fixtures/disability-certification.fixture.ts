import type { DisabilityCertificationPendingViewModel } from '@/types/models';

export const disabilityCertificationPendingView: DisabilityCertificationPendingViewModel = {
  title: '残疾人认证',
  description: '请准备认证资料，提交后等待审核。',
  valueText: '用于身份核验和投递前置校验。',
  materialHint: '请按页面要求准备证件号、残疾类别、等级和证件照片。',
  privacyHint: '认证资料仅用于身份核验。',
  status: {
    key: 'contract_pending',
    label: '待完善',
    tone: 'warning',
    description: '请准备认证资料后提交审核。',
    sourceText: '待同步'
  },
  statePanels: [
    {
      id: 'not_submitted',
      title: '未提交',
      label: '资料待提交',
      description: '认证资料待提交。',
      tone: 'muted',
      active: true,
      primaryActionText: '准备材料',
      secondaryActionText: '查看资料清单'
    },
    {
      id: 'pending_review',
      title: '待审核',
      label: '等待审核结果',
      description: '提交后等待审核结果。',
      tone: 'warning',
      active: false,
      primaryActionText: '刷新状态',
      secondaryActionText: '查看材料摘要'
    },
    {
      id: 'approved',
      title: '已通过',
      label: '认证通过',
      description: '认证资料已通过审核。',
      tone: 'success',
      active: false,
      primaryActionText: '查看材料摘要',
      secondaryActionText: '刷新状态'
    },
    {
      id: 'rejected',
      title: '已驳回',
      label: '认证未通过',
      description: '请按提示补充材料后重新提交。',
      tone: 'error',
      active: false,
      primaryActionText: '查看驳回说明',
      secondaryActionText: '等待重新提交'
    }
  ],
  pendingNotice: {
    state: 'empty',
    title: '暂不能提交认证资料',
    actionText: '了解',
    description: '认证资料暂不可提交，请先准备所需材料。'
  },
  requiredMaterials: [
    {
      id: 'certificate-number',
      label: '残疾证号',
      description: '用于平台核验证件信息，真实提交前会按规则脱敏展示。',
      stateText: '待上传',
      availabilityText: '当前暂不可上传',
      futureText: '请准备对应材料',
      actionText: '选择材料',
      actionDisabled: true,
      actionUnavailableText: '材料准备完成后可使用',
      actionKind: 'unavailable'
    },
    {
      id: 'disability-type',
      label: '残疾类别',
      description: '用于说明证件类别，后续按统一字典选择。',
      stateText: '待上传',
      availabilityText: '当前暂不可上传',
      futureText: '请准备对应材料',
      actionText: '选择材料',
      actionDisabled: true,
      actionUnavailableText: '材料准备完成后可使用',
      actionKind: 'unavailable'
    },
    {
      id: 'disability-level',
      label: '残疾等级',
      description: '用于说明证件等级，后续按统一字典选择。',
      stateText: '待上传',
      availabilityText: '当前暂不可上传',
      futureText: '请准备对应材料',
      actionText: '选择材料',
      actionDisabled: true,
      actionUnavailableText: '材料准备完成后可使用',
      actionKind: 'unavailable'
    },
    {
      id: 'certificate-material',
      label: '证件照片/材料',
      description: '用于上传证件材料。',
      stateText: '待上传',
      availabilityText: '当前暂不可上传',
      futureText: '请准备对应材料',
      actionText: '选择材料',
      actionDisabled: true,
      actionUnavailableText: '材料准备完成后可使用',
      actionKind: 'unavailable'
    }
  ],
  contractGaps: ['材料上传', '材料查看', '重新提交', '状态同步'],
  actionText: '提交认证资料',
  actionDisabled: true,
  submitUnavailableText: '暂不可提交'
};
