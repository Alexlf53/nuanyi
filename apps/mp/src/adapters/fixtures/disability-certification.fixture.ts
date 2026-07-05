import type { DisabilityCertificationPendingViewModel } from '@/types/models';

export const disabilityCertificationPendingView: DisabilityCertificationPendingViewModel = {
  title: '残疾人认证',
  description: '认证资料提交和审核功能正在准备中，当前只展示准备清单，不上传材料。',
  valueText: '后续可用于求职者身份核验、投递前置校验和平台材料核验。',
  materialHint: '待上传材料包含证件号、残疾类别、等级和证件照片；上传功能开放后再提交，不会展示内部文件路径。',
  privacyHint: '真实可用后应只展示本人脱敏信息，不在页面保存材料地址或平台审核内部备注。',
  status: {
    key: 'contract_pending',
    label: '准备中',
    tone: 'warning',
    description: '认证资料提交和审核功能正在准备中，当前只展示准备清单。',
    sourceText: '待同步'
  },
  statePanels: [
    {
      id: 'not_submitted',
      title: '未提交',
      label: '资料待提交',
      description: '真实提交入口等待材料上传功能开放，当前不能上传材料。',
      tone: 'muted',
      active: true,
      primaryActionText: '等待上传能力',
      secondaryActionText: '查看资料清单'
    },
    {
      id: 'pending_review',
      title: '待审核',
      label: '等待审核结果',
      description: '提交后的审核进展将以平台同步结果为准，小程序不本地生成审核进度。',
      tone: 'warning',
      active: false,
      primaryActionText: '刷新状态',
      secondaryActionText: '查看材料摘要'
    },
    {
      id: 'approved',
      title: '已通过',
      label: '认证通过',
      description: '通过状态必须来自平台同步结果，小程序不伪造成功状态。',
      tone: 'success',
      active: false,
      primaryActionText: '查看材料摘要',
      secondaryActionText: '刷新状态'
    },
    {
      id: 'rejected',
      title: '已驳回',
      label: '认证未通过',
      description: '驳回原因和重新提交规则等待平台同步。',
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
    description: '认证提交入口正在等待材料上传功能开放；当前页面用于提前了解资料要求，不会提交空材料、不会生成审核进度，也不会展示通过态。'
  },
  requiredMaterials: [
    {
      id: 'certificate-number',
      label: '残疾证号',
      description: '用于平台核验证件信息，真实提交前会按规则脱敏展示。',
      stateText: '待上传',
      availabilityText: '当前暂不可上传',
      futureText: '上传功能开放后可选择材料',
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
      futureText: '上传功能开放后可选择材料',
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
      futureText: '上传功能开放后可选择材料',
      actionText: '选择材料',
      actionDisabled: true,
      actionUnavailableText: '材料准备完成后可使用',
      actionKind: 'unavailable'
    },
    {
      id: 'certificate-material',
      label: '证件照片/材料',
      description: '用于上传证件材料；当前上传功能准备中，不保存本地材料地址。',
      stateText: '待上传',
      availabilityText: '当前暂不可上传',
      futureText: '上传功能开放后可选择材料',
      actionText: '选择材料',
      actionDisabled: true,
      actionUnavailableText: '材料准备完成后可使用',
      actionKind: 'unavailable'
    }
  ],
  contractGaps: ['材料上传入口', '账号登录同步', '重新提交交互', '异常提示优化'],
  actionText: '提交认证资料',
  actionDisabled: true,
  submitUnavailableText: '暂不可提交'
};
