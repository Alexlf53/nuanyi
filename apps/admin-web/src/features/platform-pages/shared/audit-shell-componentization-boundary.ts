export const ADMIN_AUDIT_SHELL_COMPONENTIZATION_PREP = 'AdminAuditShellComponentizationPrep' as const;

export type AdminAuditShellBoundaryKey =
  | 'title_fields'
  | 'audit_type'
  | 'materials'
  | 'logs'
  | 'actions'
  | 'status_display'
  | 'error_empty_states';

export type AdminAuditShellBoundary = {
  key: AdminAuditShellBoundaryKey;
  label: string;
  reusable: boolean;
  sharedEntry?: string;
  rule: string;
};

export const adminAuditShellComponentizationBoundaries: AdminAuditShellBoundary[] = [
  {
    key: 'title_fields',
    label: '标题字段',
    reusable: false,
    rule: '由页面侧配置标题、profile 字段和详情字段名称；共享壳只消费字段配置。',
  },
  {
    key: 'audit_type',
    label: '审核类型',
    reusable: false,
    rule: '审核类型、状态、DTO 和权限必须等 shared-kernel/API 契约，不在平台端壳内发明。',
  },
  {
    key: 'materials',
    label: '材料区',
    reusable: true,
    sharedEntry: 'ReviewDetailSections',
    rule: '材料字段可复用详情展示结构；真实文件访问字段和私有 URL 策略必须由 API 契约提供。',
  },
  {
    key: 'logs',
    label: '日志区',
    reusable: true,
    sharedEntry: 'ReviewLogDrawer',
    rule: '日志 Drawer 外观、空态、分页、profile 区可复用；日志 DTO、分页来源和权限不在壳内定义。',
  },
  {
    key: 'actions',
    label: '操作区',
    reusable: true,
    sharedEntry: 'AuditReviewFooter',
    rule: '抽屉底部按钮布局、loading/disabled/danger 渲染复用；通过、驳回、批量动作和权限由具体审核契约决定。',
  },
  {
    key: 'status_display',
    label: '状态展示',
    reusable: true,
    sharedEntry: 'AdminStatusBadge',
    rule: '状态 Badge 外观复用；文案、颜色 meta 优先来自 shared-kernel 或 adapter 已映射 meta。',
  },
  {
    key: 'error_empty_states',
    label: '错误态和空态',
    reusable: true,
    rule: '短中文错误、空日志、空详情和待 API 接入提示可复用；不得透出 URL/header/token/原始错误。',
  },
];

export const adminAuditShellCandidatePages = [
  {
    route: '/audit/company-onboarding',
    page: '企业入驻审核',
    dataPolicy: 'existing_api_adapter',
    actionPolicy: 'existing_review_actions',
    reusableEntries: ['AdminStatusTabs', 'CompanyAuditTable', 'CompanyAuditLogDrawer', 'AdminStatusBadge', 'AuditReviewFooter'],
    localBoundaries: ['企业字段配置', '批量通过', '驳回表单', '企业入驻审核 API 错误语义'],
  },
  {
    route: '/audit/job-postings',
    page: '职位发布审核',
    dataPolicy: 'existing_api_adapter',
    actionPolicy: 'existing_review_actions',
    reusableEntries: ['ReviewDetailSections', 'ReviewLogDrawer', 'AdminStatusBadge', 'AuditReviewFooter'],
    localBoundaries: ['职位字段配置', '驳回表单', '职位审核 API 错误语义', 'review action policy'],
  },
  {
    route: '/audit/disability-certifications',
    page: '残疾证审核',
    dataPolicy: 'real_api_adapter_with_dev_read_fallback',
    actionPolicy: 'real_review_api_actions_no_mock_success',
    reusableEntries: ['ReviewDetailSections', 'AdminSafeMaterialPreview', 'ReviewLogDrawer', 'AdminStatusBadge', 'AuditReviewFooter'],
    localBoundaries: ['认证人字段配置', '材料元数据安全展示', '真实 API 错误中文降级', 'review action policy'],
  },
] as const;
