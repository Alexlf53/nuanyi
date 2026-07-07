import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  packageJson: 'package.json',
  enterpriseNavigation: 'src/features/navigation/enterprise-navigation.ts',
  actionPermissionFacade: 'src/features/enterprise-pages/enterprise-action-permission-facade.ts',
  enterpriseProtection: 'src/features/enterprise-shell/enterprise-protection.ts',
  protectedPage: 'src/features/enterprise-shell/protected-page.tsx',
  enterpriseShell: 'src/features/enterprise-shell/enterprise-shell.tsx',
  noPermissionPage: 'src/app/no-permission/page.tsx',
  noPermissionPanel: 'src/features/enterprise-shell/no-permission-panel.tsx',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  companyAdapter: 'src/features/enterprise-pages/company/company-onboarding-adapter.ts',
  companyApiAdapter: 'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts',
  companyAuditFlags: 'src/features/enterprise-pages/company/company-onboarding-audit-flags.ts',
  companyConstants: 'src/features/enterprise-pages/company/company-onboarding-constants.ts',
  companyModel: 'src/features/enterprise-pages/company/company-onboarding-model.ts',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobApiClient: 'src/features/enterprise-pages/jobs/job-api-client.ts',
  jobAdapter: 'src/features/enterprise-pages/jobs/job-management-adapter.ts',
  jobMapper: 'src/features/enterprise-pages/jobs/job-mapper.ts',
  jobPublishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  jobAuth: 'src/features/enterprise-pages/jobs/job-management-auth.ts',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  applicationActionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryApiClient: 'src/features/enterprise-pages/applications/delivery-api-client.ts',
  deliveryActions: 'src/features/enterprise-pages/applications/delivery-actions.ts',
  deliveryContract: 'src/features/enterprise-pages/applications/delivery-contract.ts',
  deliveryMapper: 'src/features/enterprise-pages/applications/delivery-mapper.ts',
  deliveryMock: 'src/features/enterprise-pages/applications/delivery-mock.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  interviewApiClient: 'src/features/enterprise-pages/interviews/interview-api-client.ts',
  interviewActionRow: 'src/features/enterprise-pages/interviews/interview-action-row.tsx',
  interviewActions: 'src/features/enterprise-pages/interviews/interview-actions.ts',
  interviewContract: 'src/features/enterprise-pages/interviews/interview-contract.ts',
  interviewManagementAdapter: 'src/features/enterprise-pages/interviews/interview-management-adapter.ts',
  interviewMapper: 'src/features/enterprise-pages/interviews/interview-mapper.ts',
  interviewMock: 'src/features/enterprise-pages/interviews/interview-mock.ts',
  interviewPolicy: 'src/features/enterprise-pages/interviews/interview-policy.ts',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  dashboardPage: 'src/app/dashboard/page.tsx',
  companyPage: 'src/app/company/page.tsx',
  jobsPage: 'src/app/jobs/page.tsx',
  jobNewPage: 'src/app/jobs/new/page.tsx',
  jobEditPage: 'src/app/jobs/[jobId]/edit/page.tsx',
  applicationsPage: 'src/app/applications/page.tsx',
  interviewsPage: 'src/app/interviews/page.tsx',
  accountsPage: 'src/app/settings/accounts/page.tsx',
  rolesPage: 'src/app/settings/roles/page.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

const rbacFrontendConsumptionLanding = [
  {
    area: '菜单可见性',
    file: files.enterpriseNavigation,
    requiredTokens: [
      'requiredPermission?: EnterprisePermissionCode',
      'getVisibleNavigationItems',
      'hasEnterprisePermission(session, child.requiredPermission)',
      'EnterprisePermissionCode.RbacManage',
    ],
  },
  {
    area: '路由访问',
    file: files.enterpriseProtection,
    requiredTokens: [
      'canAccessEnterpriseRoute',
      'hasEnterprisePermission(session, requiredPermission)',
    ],
  },
  {
    area: '路由声明',
    file: files.protectedPage,
    requiredTokens: [
      'requiredPermission: EnterprisePermissionCode',
      'canAccessEnterpriseRoute(session, requiredPermission)',
    ],
  },
  {
    area: '职位动作',
    file: files.actionPermissionFacade,
    requiredTokens: [
      'resolveEnterpriseJobActionPermission',
      'job.availableActions.includes(input.action)',
    ],
  },
  {
    area: '简历动作',
    file: files.actionPermissionFacade,
    requiredTokens: [
      'resolveEnterpriseApplicationActionPermission',
      'enabled: actionState.enabled',
      'disabledReason: actionState.reason',
    ],
  },
  {
    area: '面试动作',
    file: files.actionPermissionFacade,
    requiredTokens: [
      'resolveEnterpriseInterviewActionPermission',
      'enabled: !action.disabled',
      'disabledReason: action.disabledReason',
    ],
  },
  {
    area: '账号设置',
    file: files.accountsBoard,
    requiredTokens: [
      'resolveEnterpriseSettingsActionPermission',
      'accountEditPermission',
      'accountResetPasswordPermission',
      'accountDisablePermission',
    ],
  },
  {
    area: '角色设置',
    file: files.rolesBoard,
    requiredTokens: [
      'resolveEnterpriseSettingsActionPermission',
      'roleEditPermission',
      'roleAssignPermission',
      'roleDisablePermission',
    ],
  },
];

const settingsActionButtonContracts = [
  {
    area: '账号设置',
    content: source.accountsBoard,
    buttons: [
      { label: '编辑', permissionToken: 'accountEditPermission' },
      { label: '重置密码', permissionToken: 'accountResetPasswordPermission' },
      { label: '停用', permissionToken: 'accountDisablePermission', danger: true },
    ],
  },
  {
    area: '角色设置',
    content: source.rolesBoard,
    buttons: [
      { label: '编辑', permissionToken: 'roleEditPermission' },
      { label: '分配权限', permissionToken: 'roleAssignPermission' },
      { label: '停用', permissionToken: 'roleDisablePermission', danger: true },
    ],
  },
];

const restrictedActionFeedbackContracts = [
  {
    area: '职位列表认证受限提示',
    content: source.jobsBoard,
    owner: 'jobs-management-board.tsx',
    tokens: [
      'enterpriseJobCertificationRequiredMessage',
      'messageApi.warning(enterpriseJobCertificationRequiredMessage)',
    ],
  },
  {
    area: '职位发布页认证受限提示',
    content: source.jobPublishPage,
    owner: 'job-publish-page.tsx',
    tokens: [
      'enterpriseJobCertificationRequiredMessage',
      'messageApi.warning(enterpriseJobCertificationRequiredMessage)',
      'title={enterpriseJobCertificationRequiredMessage}',
    ],
  },
  {
    area: '简历动作受限提示',
    content: source.applicationsBoard,
    owner: 'applications-management-board.tsx',
    tokens: [
      'prepareEnterpriseDeliveryAction',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
    ],
  },
  {
    area: '面试动作受限提示',
    content: source.interviewsBoard,
    owner: 'interviews-management-board.tsx',
    tokens: [
      'executeEnterpriseInterviewAction',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
    ],
  },
];

const noPermissionRouteContracts = [
  {
    area: 'no-permission route shell',
    content: source.noPermissionPage,
    owner: 'no-permission/page.tsx',
    tokens: [
      '<NoPermissionPanel />',
      'enterprise-content',
      'enterprise-content-inner',
    ],
  },
  {
    area: 'no-permission product copy',
    content: source.noPermissionPanel,
    owner: 'no-permission-panel.tsx',
    tokens: [
      '暂无权限访问该功能，请联系管理员',
      '当前账号没有进入该页面所需的菜单或按钮权限。',
      '企业管理员可以在系统设置中调整账号角色和数据范围。',
    ],
  },
  {
    area: 'enterprise shell capability helper',
    content: source.enterpriseShell,
    owner: 'enterprise-shell.tsx',
    tokens: [
      'canManageEnterpriseRbac(session)',
      '{!canManageRbac ? (',
      '当前账号无企业权限配置能力',
    ],
  },
];

const actionConsumptionContracts = [
  {
    area: 'job action availableActions facade consumption',
    content: source.jobsConfig,
    owner: 'jobs-management-board.config.tsx',
    tokens: [
      'resolveJobActionViewModel(row, \'edit\')',
      'resolveJobActionViewModel(row, \'submit_for_review\')',
      'resolveJobActionViewModel(row, \'publish\')',
      'resolveJobActionViewModel(row, \'unpublish\')',
      'resolveJobActionViewModel(row, \'delete\')',
      'disabled={!publishAction.enabled',
    ],
  },
  {
    area: 'job action facade availableActions source',
    content: source.actionPermissionFacade,
    owner: 'enterprise-action-permission-facade.ts',
    tokens: [
      'resolveEnterpriseJobActionPermission',
      'job.availableActions.includes(input.action)',
    ],
  },
  {
    area: 'application action availableActions facade consumption',
    content: source.applicationActionRow,
    owner: 'application-action-row.tsx',
    tokens: [
      'const actionAvailability = delivery.availableActions',
      'resolveEnterpriseApplicationActionPermission(actionAvailability.mark_suitable)',
      'resolveEnterpriseApplicationActionPermission(actionAvailability.mark_not_suitable)',
      'resolveEnterpriseApplicationActionPermission(actionAvailability.invite_interview)',
      'disabled: !markSuitablePermission.enabled',
      'title: markSuitablePermission.disabledReason',
      'danger: true',
    ],
  },
  {
    area: 'interview action disabledReason facade consumption',
    content: source.interviewActionRow,
    owner: 'interview-action-row.tsx',
    tokens: [
      'resolveEnterpriseInterviewActionPermission(action)',
      'title={permission.disabledReason}',
      'disabled={!permission.enabled',
      'danger={action.danger}',
    ],
  },
  {
    area: 'delivery action no pseudo success readiness',
    content: source.deliveryActions,
    owner: 'delivery-actions.ts',
    tokens: [
      'delivery.availableActions?.[actionType]',
      'actionExecuted: false',
      'deliveryActionPrepareOnlyMessageMap[actionType]',
      'deliveryActionRuntimeUnavailableMessageMap[actionType]',
    ],
  },
  {
    area: 'interview action no pseudo success readiness',
    content: source.interviewActions,
    owner: 'interview-actions.ts',
    tokens: [
      'getInterviewActionDescriptors(interview.status)',
      'actionDescriptor.disabledReason',
      'actionExecuted: false',
      'interviewActionPrepareOnlyMessageMap[actionKey]',
      'interviewActionRuntimeUnavailableMessageMap[actionKey]',
    ],
  },
];

const safeErrorBoundaryContracts = [
  {
    area: 'job API safe error mapping',
    content: source.jobApiClient,
    owner: 'job-api-client.ts',
    tokens: [
      'toReadableEnterpriseJobApiError',
      "return '请重新登录'",
      "return '职位不存在或已被删除'",
      "return '职位操作暂不可用'",
      'return toReadableEnterpriseJobApiError(`职位接口请求失败：${response.status}`)',
    ],
  },
  {
    area: 'delivery API safe error mapping',
    content: source.deliveryApiClient,
    owner: 'delivery-api-client.ts',
    tokens: [
      'toReadableEnterpriseDeliveryApiError',
      "return '请重新登录'",
      "return '简历不存在'",
      "return '加载失败'",
    ],
  },
  {
    area: 'interview API safe error mapping',
    content: source.interviewApiClient,
    owner: 'interview-api-client.ts',
    tokens: [
      'toReadableEnterpriseInterviewApiError',
      "return '请重新登录'",
      "return '面试不存在'",
      "return '加载失败'",
    ],
  },
  {
    area: 'interview action safe error mapping',
    content: source.interviewActions,
    owner: 'interview-actions.ts',
    tokens: [
      'toReadableEnterpriseInterviewActionError',
      "return '请重新登录'",
      "return '面试不存在'",
      "return '当前状态暂不可执行该操作'",
      "return '操作失败'",
    ],
  },
];

const actionViewModelContract = [
  {
    area: 'action facade future RBAC input shape',
    content: source.actionPermissionFacade,
    owner: 'enterprise-action-permission-facade.ts',
    tokens: [
      'interface EnterpriseActionPermissionReadinessInput',
      'permissions?: readonly unknown[]',
      'dataScope?: unknown',
      '} & EnterpriseActionPermissionReadinessInput',
      'DeliveryActionState & EnterpriseActionPermissionReadinessInput',
      'Pick<InterviewActionDescriptor, \'disabled\' | \'disabledReason\'> & EnterpriseActionPermissionReadinessInput',
    ],
  },
  {
    area: 'job action view model source',
    content: source.jobsConfig,
    owner: 'jobs-management-board.config.tsx',
    tokens: [
      'export type JobActionViewModel = EnterpriseActionPermissionDecision',
      'resolveJobActionViewModel',
      'return resolveEnterpriseJobActionPermission({ job, action });',
    ],
  },
  {
    area: 'application action view model source',
    content: source.applicationActionRow,
    owner: 'application-action-row.tsx',
    tokens: [
      'const actionAvailability = delivery.availableActions',
      'resolveEnterpriseApplicationActionPermission(actionAvailability.mark_suitable)',
      'resolveEnterpriseApplicationActionPermission(actionAvailability.mark_not_suitable)',
      'resolveEnterpriseApplicationActionPermission(actionAvailability.invite_interview)',
    ],
  },
  {
    area: 'interview action view model source',
    content: source.interviewActionRow,
    owner: 'interview-action-row.tsx',
    tokens: [
      'resolveEnterpriseInterviewActionPermission(action)',
      'disabled={!permission.enabled',
      'title={permission.disabledReason}',
    ],
  },
  {
    area: 'settings action view model source',
    content: source.accountsBoard + source.rolesBoard,
    owner: 'accounts-management-board.tsx / roles-management-board.tsx',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'disabled={!accountEditPermission.enabled}',
      'disabled={!roleEditPermission.enabled}',
    ],
  },
];

const adapterFacadePreflightContracts = [
  {
    area: 'job adapter and mapper action view model seam',
    content: source.jobAdapter + source.jobMapper,
    owner: 'jobs/job-management-adapter.ts / jobs/job-mapper.ts',
    tokens: [
      'availableActions',
      'EnterpriseJobAction',
    ],
  },
  {
    area: 'delivery adapter action DTO seam',
    content: source.deliveryContract + source.deliveryMapper + source.deliveryActions,
    owner: 'applications delivery adapter/facade files',
    tokens: [
      'availableActions: Record<DeliveryActionType, DeliveryActionState>',
      'availableActions?: EnterpriseApplicationAvailableActionDto[]',
      'resolveDeliveryAvailableActions(rawStatus, dto.availableActions)',
      'delivery.availableActions?.[actionType]',
      'action.disabledReason',
    ],
  },
  {
    area: 'interview policy and action facade seam',
    content: source.interviewPolicy + source.interviewActions,
    owner: 'interviews interview-policy.ts / interview-actions.ts',
    tokens: [
      'disabledReason',
      'getInterviewActionDescriptors',
      'getInterviewActionExecutionReadiness',
      'actionDescriptor.disabledReason',
    ],
  },
  {
    area: 'settings no-op facade seam',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'enterprise-action-permission-facade.ts / settings boards',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'enabled: true',
      'accountEditPermission',
      'roleEditPermission',
    ],
  },
];

const scopedFieldFacadePreflightContracts = [
  {
    area: 'facade scoped field readiness input',
    content: source.actionPermissionFacade,
    owner: 'enterprise-action-permission-facade.ts',
    tokens: [
      'interface EnterpriseActionPermissionReadinessInput',
      'permissions?: readonly unknown[]',
      'dataScope?: unknown',
    ],
  },
  {
    area: 'job scoped action seam',
    content: source.jobAdapter + source.jobMapper + source.jobsConfig,
    owner: 'jobs adapter/mapper/config files',
    tokens: [
      'availableActions',
      'resolveEnterpriseJobActionPermission({ job, action }).enabled',
    ],
  },
  {
    area: 'application scoped action seam',
    content: source.deliveryContract + source.deliveryMapper + source.applicationActionRow,
    owner: 'applications adapter/mapper/action row files',
    tokens: [
      'availableActions',
      'disabledReason',
      'resolveEnterpriseApplicationActionPermission',
    ],
  },
  {
    area: 'interview scoped action seam',
    content: source.interviewPolicy + source.interviewActionRow + source.interviewActions,
    owner: 'interviews policy/action row/action files',
    tokens: [
      'disabledReason',
      'resolveEnterpriseInterviewActionPermission',
      'getInterviewActionExecutionReadiness',
    ],
  },
  {
    area: 'settings scoped action seam',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'settings facade/action files',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'accountEditPermission',
      'roleEditPermission',
      'enabled: true',
    ],
  },
];

const dataScopeActionReadinessContracts = [
  {
    area: 'data scope action facade input seam',
    content: source.actionPermissionFacade,
    owner: 'enterprise-action-permission-facade.ts',
    tokens: [
      'interface EnterpriseActionPermissionReadinessInput',
      'permissions?: readonly unknown[]',
      'dataScope?: unknown',
      'export interface EnterpriseActionPermissionDecision',
      'disabledReason?: string',
      'enabled: boolean',
    ],
  },
  {
    area: 'job action scope seam',
    content: source.jobsConfig + source.jobAdapter + source.jobMapper,
    owner: 'jobs config/adapter/mapper files',
    tokens: [
      'availableActions',
      'resolveEnterpriseJobActionPermission({ job, action }).enabled',
      'canRunJobAction',
      'getDisabledActionTip',
    ],
  },
  {
    area: 'application action scope seam',
    content: source.deliveryMapper + source.applicationActionRow + source.deliveryActions + source.applicationsBoard,
    owner: 'applications mapper/action row/action helper files',
    tokens: [
      'resolveDeliveryAvailableActions(rawStatus, dto.availableActions)',
      'resolveEnterpriseApplicationActionPermission',
      'disabledReason',
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'if (feedback.actionExecuted) {',
    ],
  },
  {
    area: 'interview action scope seam',
    content: source.interviewPolicy + source.interviewActionRow + source.interviewActions + source.interviewsBoard,
    owner: 'interviews policy/action row/action helper files',
    tokens: [
      'getInterviewActionDescriptors',
      'resolveEnterpriseInterviewActionPermission',
      'disabledReason',
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
    ],
  },
  {
    area: 'settings action scope no-op seam',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'settings action files',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'enabled: true',
      'accountEditPermission',
      'roleEditPermission',
    ],
  },
];

const applicationInterviewTruthGateContracts = [
  {
    area: 'application action truthful execution boundary',
    content: source.applicationsBoard + source.deliveryActions + source.deliveryApiClient + source.deliveryMapper,
    owner: 'applications-management-board.tsx / delivery-actions.ts',
    tokens: [
      'const feedback = await prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'if (feedback.ok) {\n        messageApi.success(feedback.message);',
      'if (feedback.actionExecuted) {',
      'EnterpriseApplicationActionResultDto',
      'requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>',
      'fromEnterpriseApplicationActionResultDto(result)',
      'toReadableEnterpriseDeliveryApiError',
      'deliveryActionPrepareOnlyMessageMap[actionType]',
      'deliveryActionRuntimeUnavailableMessageMap[actionType]',
      'actionExecuted: false',
      'actionExecuted: true',
    ],
  },
  {
    area: 'interview action truthful execution boundary',
    content: source.interviewsBoard + source.interviewActions + source.interviewApiClient,
    owner: 'interviews-management-board.tsx / interview-actions.ts',
    tokens: [
      'const feedback = await executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'if (!feedback.ok) {',
      'messageApi.success(feedback.message);',
      'InterviewActionResultDto',
      'ReinviteEnterpriseApplicationInterviewResultDto',
      'requestEnterpriseInterviewApi<InterviewActionResultDto>',
      'toReadableEnterpriseInterviewActionError',
      'interviewActionPrepareOnlyMessageMap[actionKey]',
      'interviewActionRuntimeUnavailableMessageMap[actionKey]',
      'actionExecuted: false',
      'actionExecuted: true',
    ],
  },
  {
    area: 'enterprise visible application/interview state boundary',
    content: source.applicationsConfig + source.interviewsConfig + source.deliveryContract + source.deliveryMapper + source.deliveryMock + source.interviewPolicy,
    owner: 'applications/interviews presentation and mapper files',
    tokens: [
      'ApplicationStatus.Submitted',
      'ApplicationStatus.InterviewInvited',
      'pending_confirmation',
      'pending_interview',
      'not_passed',
    ],
  },
];

const writeActionConsumptionBoundaryContracts = [
  {
    area: 'application write action helper ownership',
    content: source.deliveryActions,
    owner: 'delivery-actions.ts',
    tokens: [
      'getDeliveryActionExecutionReadiness',
      'getDeliveryApiSource() !== \'api\'',
      'process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED !== \'true\'',
      'ensureEnterpriseDeliverySessionContext(sessionContext)',
      'buildDeliveryActionRequest(delivery.deliveryId, actionType)',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'interview write action helper ownership',
    content: source.interviewActions,
    owner: 'interview-actions.ts',
    tokens: [
      'getInterviewActionExecutionReadiness',
      'getInterviewReadSource() !== \'api\'',
      'process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED !== \'true\'',
      'ensureEnterpriseInterviewSessionContext(sessionContext)',
      'buildInterviewActionRequest(interview.interviewId, actionKey)',
      'resolveInterviewActionResult(result)',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'application page consumes helper result only',
    content: source.applicationsBoard,
    owner: 'applications-management-board.tsx',
    tokens: [
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'if (feedback.actionExecuted) {',
    ],
  },
  {
    area: 'interview page consumes helper result only',
    content: source.interviewsBoard,
    owner: 'interviews-management-board.tsx',
    tokens: [
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
    ],
  },
];

const uowActionRefreshReadinessContracts = [
  {
    area: 'application action success refresh readiness',
    content: source.applicationsBoard,
    owner: 'applications-management-board.tsx',
    tokens: [
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'feedback.detail ?? await getEnterpriseDelivery(record.deliveryId, sessionContext)',
      'setDetailErrorMessage(undefined)',
      'const readableError = getReadableBoardError(error, \'简历详情暂不可用，请稍后重试\')',
      'messageApi.error(readableError)',
    ],
  },
  {
    area: 'interview action success refresh readiness',
    content: source.interviewsBoard,
    owner: 'interviews-management-board.tsx',
    tokens: [
      'messageApi.success(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'await loadInterviews(currentQuery)',
      'setDetailInterview(await getInterviewDetail(interviewId, sessionContext))',
      'const readableError = getReadableBoardError(error, \'面试详情暂不可用，请稍后重试\')',
      'messageApi.error(readableError)',
    ],
  },
  {
    area: 'application/interview action refresh stays behind truthful execution',
    content: source.deliveryActions + source.interviewActions,
    owner: 'delivery-actions.ts / interview-actions.ts',
    tokens: [
      'actionExecuted: true',
      'actionExecuted: false',
      'deliveryActionRuntimeUnavailableMessageMap[actionType]',
      'interviewActionRuntimeUnavailableMessageMap[actionKey]',
      'toReadableEnterpriseDeliveryApiError(error.message)',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
];

const actionUowSmokeChecklistContracts = [
  {
    area: 'application write action smoke checklist',
    content: source.deliveryActions + source.applicationsBoard,
    owner: 'delivery-actions.ts / applications-management-board.tsx',
    tokens: [
      'requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>',
      'actionExecuted: true',
      'actionExecuted: false',
      'messageApi.success(feedback.message)',
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'feedback.detail ?? await getEnterpriseDelivery(record.deliveryId, sessionContext)',
      'toReadableEnterpriseDeliveryApiError(error.message)',
    ],
  },
  {
    area: 'interview write action smoke checklist',
    content: source.interviewActions + source.interviewsBoard,
    owner: 'interview-actions.ts / interviews-management-board.tsx',
    tokens: [
      'requestEnterpriseInterviewApi<InterviewActionResultDto>',
      'ReinviteEnterpriseApplicationInterviewResultDto',
      'resolveInterviewActionResult(result)',
      'actionExecuted: true',
      'actionExecuted: false',
      'messageApi.success(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'await loadInterviews(currentQuery)',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
  {
    area: 'application/interview truth boundary smoke checklist',
    content: source.applicationsConfig + source.deliveryMapper + source.deliveryMock + source.interviewsConfig + source.interviewPolicy,
    owner: 'applications/interviews presentation and mapper files',
    tokens: [
      'ApplicationStatus.Submitted',
      'ApplicationStatus.InterviewInvited',
      'pending_confirmation',
      'pending_interview',
      'not_passed',
    ],
  },
];

const reinviteSmokeConsumptionContracts = [
  {
    area: 'reinvite action helper consumes API result',
    content: source.interviewActions,
    owner: 'interview-actions.ts',
    tokens: [
      "reinvite: 'reinvite'",
      "actionKey === 'reinvite'",
      'requestEnterpriseInterviewApi<ReinviteEnterpriseApplicationInterviewResultDto>',
      'resolveInterviewActionResult(result)',
      'previousInterview',
      'actionExecuted: true',
      'actionExecuted: false',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
  {
    area: 'reinvite page consumes helper feedback and refreshes',
    content: source.interviewsBoard,
    owner: 'interviews-management-board.tsx',
    tokens: [
      'const feedback = await executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'messageApi.success(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'await loadInterviews(currentQuery)',
      'setDetailInterview(await getInterviewDetail(interviewId, sessionContext))',
    ],
  },
  {
    area: 'reinvite status and minimal form boundary',
    content: source.interviewPolicy,
    owner: 'interview-policy.ts',
    tokens: [
      'minimal_api_compatible',
      '再次邀约会沿用当前面试基础信息；如需重新填写面试安排，请等待后续功能开放。',
      'InterviewStatus.Passed',
      'InterviewStatus.NotPassed',
      "key: 'reinvite'",
      "label: '再次邀约'",
    ],
  },
];

const actionSessionUxSmokeContracts = [
  {
    area: 'application action success and refresh stays behind helper result',
    content: source.applicationsBoard + source.deliveryActions,
    owner: 'applications-management-board.tsx / delivery-actions.ts',
    tokens: [
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>',
      'actionExecuted: true',
      'actionExecuted: false',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'feedback.detail ?? await getEnterpriseDelivery(record.deliveryId, sessionContext)',
      'toReadableEnterpriseDeliveryApiError(error.message)',
    ],
  },
  {
    area: 'interview action success and refresh stays behind helper result',
    content: source.interviewsBoard + source.interviewActions,
    owner: 'interviews-management-board.tsx / interview-actions.ts',
    tokens: [
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'requestEnterpriseInterviewApi<InterviewActionResultDto>',
      'ReinviteEnterpriseApplicationInterviewResultDto',
      'resolveInterviewActionResult(result)',
      'actionExecuted: true',
      'actionExecuted: false',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
  {
    area: 'jobs applications interviews settings safe session ux mapper',
    content:
      source.jobApiClient
      + source.deliveryApiClient
      + source.interviewApiClient
      + source.interviewActions
      + source.actionPermissionFacade,
    owner: 'enterprise action/session UX safe mapper files',
    tokens: [
      'toReadableEnterpriseJobApiError',
      'toReadableEnterpriseDeliveryApiError',
      'toReadableEnterpriseInterviewApiError',
      'toReadableEnterpriseInterviewActionError',
      "return '请重新登录'",
      'resolveEnterpriseSettingsActionPermission',
      'disabledReason?: string',
      'enabled: true',
    ],
  },
  {
    area: 'settings remains readiness skeleton behind no-op facade',
    content: source.accountsBoard + source.rolesBoard,
    owner: 'accounts-management-board.tsx / roles-management-board.tsx',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'accountEditPermission',
      'accountResetPasswordPermission',
      'accountDisablePermission',
      'roleEditPermission',
      'roleAssignPermission',
      'roleDisablePermission',
      "title: '角色'",
      "title: '数据范围'",
    ],
  },
];

const dataScopeAuditUxPackContracts = [
  {
    area: 'enterprise data scope UX consumes facade and action helper view models',
    content:
      source.actionPermissionFacade
      + source.jobsConfig
      + source.applicationActionRow
      + source.deliveryActions
      + source.interviewActionRow
      + source.interviewActions
      + source.accountsBoard
      + source.rolesBoard,
    owner: 'jobs/applications/interviews/settings data-scope UX seam files',
    tokens: [
      'interface EnterpriseActionPermissionReadinessInput',
      'actionScope?: unknown',
      'auditEvidence?: unknown',
      'refreshNeeded?: boolean',
      'safeMessage?: string',
      'permissions?: readonly unknown[]',
      'dataScope?: unknown',
      'resolveEnterpriseJobActionPermission({ job, action }).enabled',
      'resolveEnterpriseApplicationActionPermission',
      'resolveEnterpriseInterviewActionPermission',
      'resolveEnterpriseSettingsActionPermission',
      'disabledReason',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'application and interview action audit evidence view-model seam',
    content:
      source.deliveryContract
      + source.interviewContract
      + source.interviewActions
      + source.interviewsBoard
      + source.applicationsBoard,
    owner: 'applications/interviews action contract and page files',
    tokens: [
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'auditEvidence?: unknown',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'await loadDeliveries(submittedFilters)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
    ],
  },
  {
    area: 'enterprise action audit-log readiness stays behind write helpers',
    content:
      source.jobsConfig
      + source.jobAdapter
      + source.deliveryActions
      + source.interviewActions
      + source.applicationsBoard
      + source.interviewsBoard,
    owner: 'jobs/applications/interviews action helper files',
    tokens: [
      'canRunJobAction',
      'getDisabledActionTip',
      'requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>',
      'requestEnterpriseInterviewApi<InterviewActionResultDto>',
      'ReinviteEnterpriseApplicationInterviewResultDto',
      'messageApi.success(feedback.message)',
      'toReadableEnterpriseDeliveryApiError(error.message)',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
  {
    area: 'session expired and no-permission UX smoke',
    content:
      source.noPermissionPanel
      + source.jobApiClient
      + source.deliveryApiClient
      + source.interviewApiClient
      + source.interviewActions
      + source.jobPublishPage
      + source.jobsBoard,
    owner: 'enterprise safe UX and no-permission files',
    tokens: [
      '暂无权限访问该功能，请联系管理员',
      '当前账号没有进入该页面所需的菜单或按钮权限。',
      "return '请重新登录'",
      'enterpriseJobCertificationRequiredMessage',
      'messageApi.warning(enterpriseJobCertificationRequiredMessage)',
      'title={enterpriseJobCertificationRequiredMessage}',
    ],
  },
];

const actionResultConsumptionGuardContracts = [
  {
    area: 'jobs action result consumption stays behind facade helpers',
    content: source.jobsConfig + source.actionPermissionFacade,
    owner: 'jobs-management-board.config.tsx / enterprise-action-permission-facade.ts',
    tokens: [
      'resolveJobActionViewModel(row, \'publish\')',
      'resolveJobActionViewModel(row, \'unpublish\')',
      'resolveJobActionViewModel(row, \'delete\')',
      'publishAction.disabledReason',
      'deleteAction.disabledReason',
      'refreshNeeded?: boolean',
      'safeMessage?: string',
    ],
  },
  {
    area: 'application action result consumption stays behind helper feedback',
    content: source.deliveryContract + source.deliveryActions + source.applicationsBoard,
    owner: 'delivery-contract.ts / delivery-actions.ts / applications-management-board.tsx',
    tokens: [
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'actionExecuted: true',
      'actionExecuted: false',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'toReadableEnterpriseDeliveryApiError(error.message)',
    ],
  },
  {
    area: 'interview action result consumption stays behind helper feedback',
    content: source.interviewContract + source.interviewActions + source.interviewsBoard,
    owner: 'interview-contract.ts / interview-actions.ts / interviews-management-board.tsx',
    tokens: [
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'actionExecuted: true',
      'actionExecuted: false',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
];

const runtimeActionFeedbackSmokeContracts = [
  {
    area: 'jobs runtime action feedback smoke stays behind facade helpers',
    content: source.jobsConfig + source.actionPermissionFacade,
    owner: 'jobs-management-board.config.tsx / enterprise-action-permission-facade.ts',
    tokens: [
      'resolveJobActionViewModel(row, \'publish\')',
      'resolveJobActionViewModel(row, \'unpublish\')',
      'resolveJobActionViewModel(row, \'delete\')',
      'disabled={!publishAction.enabled',
      'disabled={!unpublishAction.enabled',
      'disabled={!deleteAction.enabled',
      'publishAction.disabledReason',
      'unpublishAction.disabledReason',
      'deleteAction.disabledReason',
    ],
  },
  {
    area: 'application runtime action feedback smoke consumes helper feedback',
    content: source.applicationsBoard + source.deliveryActions,
    owner: 'applications-management-board.tsx / delivery-actions.ts',
    tokens: [
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'actionExecuted: true',
      'actionExecuted: false',
      'toReadableEnterpriseDeliveryApiError(error.message)',
    ],
  },
  {
    area: 'interview runtime action feedback smoke consumes helper feedback',
    content: source.interviewsBoard + source.interviewActions,
    owner: 'interviews-management-board.tsx / interview-actions.ts',
    tokens: [
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'actionExecuted: true',
      'actionExecuted: false',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
  {
    area: 'settings RBAC readiness remains behind no-op facade',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'enterprise-action-permission-facade.ts / settings boards',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'enabled: true',
      'accountEditPermission',
      'accountResetPasswordPermission',
      'accountDisablePermission',
      'roleEditPermission',
      'roleAssignPermission',
      'roleDisablePermission',
    ],
  },
];

const productionReadinessDeltaContracts = [
  {
    area: 'production readiness action/data scope delta stays behind facade type seam',
    content: source.actionPermissionFacade,
    owner: 'enterprise-action-permission-facade.ts',
    tokens: [
      'interface EnterpriseActionPermissionReadinessInput',
      'dataScope?: unknown',
      'actionScope?: unknown',
      'auditEvidence?: unknown',
      'permissions?: readonly unknown[]',
      'export interface EnterpriseActionPermissionDecision',
      'disabledReason?: string',
      'enabled: boolean',
      'refreshNeeded?: boolean',
      'safeMessage?: string',
    ],
  },
  {
    area: 'jobs production readiness delta consumes stable action helpers',
    content: source.jobsConfig + source.jobAdapter + source.jobMapper,
    owner: 'jobs config/adapter/mapper files',
    tokens: [
      'availableActions',
      'resolveJobActionViewModel(row, \'publish\')',
      'resolveJobActionViewModel(row, \'unpublish\')',
      'resolveJobActionViewModel(row, \'delete\')',
      'publishAction.disabledReason',
      'unpublishAction.disabledReason',
      'deleteAction.disabledReason',
    ],
  },
  {
    area: 'applications production readiness delta consumes stable helper feedback',
    content: source.deliveryContract + source.deliveryMapper + source.deliveryActions + source.applicationsBoard,
    owner: 'applications contract/mapper/action/page files',
    tokens: [
      'availableActions?: EnterpriseApplicationAvailableActionDto[]',
      'resolveDeliveryAvailableActions(rawStatus, dto.availableActions)',
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'interviews production readiness delta consumes stable helper feedback',
    content: source.interviewContract + source.interviewPolicy + source.interviewActions + source.interviewsBoard,
    owner: 'interviews contract/policy/action/page files',
    tokens: [
      'getInterviewActionDescriptors',
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'actionExecuted: true',
      'actionExecuted: false',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
  {
    area: 'settings production readiness delta remains non-production no-op seam',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'enterprise-action-permission-facade.ts / settings boards',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'enabled: true',
      'accountEditPermission',
      'roleEditPermission',
      "title: '角色'",
      "title: '数据范围'",
    ],
  },
];

const realConsumptionPackContracts = [
  {
    area: 'real consumption facade view-model exposes only safe action fields',
    content: source.actionPermissionFacade,
    owner: 'enterprise-action-permission-facade.ts',
    tokens: [
      'auditEvidenceSummary?: string',
      'disabledReason?: string',
      'enabled: boolean',
      'refreshNeeded?: boolean',
      'safeMessage?: string',
      'dataScope?: unknown',
      'actionScope?: unknown',
      'auditEvidence?: unknown',
    ],
  },
  {
    area: 'application real action result seam exposes safe feedback only',
    content: source.deliveryContract + source.deliveryActions + source.applicationsBoard,
    owner: 'applications delivery contract/action/page files',
    tokens: [
      'auditEvidenceSummary?: string',
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'if (feedback.actionExecuted) {',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'interview real action result seam exposes safe feedback only',
    content: source.interviewContract + source.interviewActions + source.interviewsBoard,
    owner: 'interview contract/action/page files',
    tokens: [
      'auditEvidenceSummary?: string',
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'settings real consumption stays a no-op readiness facade',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'enterprise-action-permission-facade.ts / settings boards',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'enabled: true',
      'accountEditPermission',
      'accountResetPasswordPermission',
      'accountDisablePermission',
      'roleEditPermission',
      'roleAssignPermission',
      'roleDisablePermission',
    ],
  },
];

const realConsumptionSmokePackContracts = [
  {
    area: 'jobs action result smoke matrix stays behind safe helpers',
    content: source.jobsBoard + source.jobsConfig + source.actionPermissionFacade,
    owner: 'jobs board/config/facade files',
    tokens: [
      'resolveEnterpriseJobActionPermission',
      'resolveJobActionViewModel(row, \'publish\')',
      'resolveJobActionViewModel(row, \'unpublish\')',
      'resolveJobActionViewModel(row, \'delete\')',
      'publishAction.disabledReason',
      'unpublishAction.disabledReason',
      'deleteAction.disabledReason',
      "messageApi.success(action === 'delete' ? '职位已删除' : `${actionLabelMap[action]}成功`)",
      "messageApi.warning(error instanceof Error ? error.message : '职位操作暂不可用')",
      'auditEvidenceSummary?: string',
    ],
  },
  {
    area: 'application action result smoke matrix stays behind safe helper feedback',
    content: source.deliveryContract + source.deliveryActions + source.applicationsBoard,
    owner: 'applications contract/action/page files',
    tokens: [
      'auditEvidenceSummary?: string',
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'actionExecuted: true',
      'actionExecuted: false',
      'toReadableEnterpriseDeliveryApiError(error.message)',
    ],
  },
  {
    area: 'interview action result smoke matrix stays behind safe helper feedback',
    content: source.interviewContract + source.interviewActions + source.interviewsBoard,
    owner: 'interview contract/action/page files',
    tokens: [
      'auditEvidenceSummary?: string',
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'actionExecuted: true',
      'actionExecuted: false',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
  {
    area: 'settings production truth guard keeps readiness facade',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'enterprise-action-permission-facade.ts / settings boards',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'enabled: true',
      'accountEditPermission',
      'accountResetPasswordPermission',
      'accountDisablePermission',
      'roleEditPermission',
      'roleAssignPermission',
      'roleDisablePermission',
      "title: '角色'",
      "title: '数据范围'",
    ],
  },
];

const runtimeEnforcementReadinessContracts = [
  {
    area: 'jobs runtime enforcement readiness consumes safe action view model',
    content: source.jobsBoard + source.jobsConfig + source.actionPermissionFacade,
    owner: 'jobs board/config/facade files',
    tokens: [
      'resolveEnterpriseJobActionPermission',
      'resolveJobActionViewModel(row, \'publish\')',
      'resolveJobActionViewModel(row, \'unpublish\')',
      'resolveJobActionViewModel(row, \'delete\')',
      'publishAction.disabledReason',
      'unpublishAction.disabledReason',
      'deleteAction.disabledReason',
      'auditEvidenceSummary?: string',
      'safeMessage?: string',
    ],
  },
  {
    area: 'applications runtime enforcement readiness consumes safe helper feedback',
    content: source.deliveryContract + source.deliveryActions + source.applicationsBoard,
    owner: 'applications contract/action/page files',
    tokens: [
      'prepareEnterpriseDeliveryAction(record, actionType, sessionContext)',
      'auditEvidenceSummary?: string',
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'if (feedback.actionExecuted) {',
      'await loadDeliveries(submittedFilters)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'interviews runtime enforcement readiness consumes safe helper feedback',
    content: source.interviewContract + source.interviewActions + source.interviewsBoard,
    owner: 'interview contract/action/page files',
    tokens: [
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'auditEvidenceSummary?: string',
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'messageApi.success(feedback.message)',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'actionExecuted: true',
      'actionExecuted: false',
    ],
  },
  {
    area: 'settings runtime enforcement readiness remains non-production facade',
    content: source.actionPermissionFacade + source.accountsBoard + source.rolesBoard,
    owner: 'enterprise-action-permission-facade.ts / settings boards',
    tokens: [
      'resolveEnterpriseSettingsActionPermission',
      'enabled: true',
      'accountEditPermission',
      'accountResetPasswordPermission',
      'accountDisablePermission',
      'roleEditPermission',
      'roleAssignPermission',
      'roleDisablePermission',
      "title: '角色'",
      "title: '数据范围'",
    ],
  },
];

const interviewModuleFoundationContracts = [
  {
    area: 'interview module page and detail shell stays behind adapter seam',
    content: source.interviewsBoard,
    owner: 'interviews-management-board.tsx',
    tokens: [
      'listInterviewRecords(interviewInitialQuery, sessionContext)',
      'getInterviewDetail(interviewId, sessionContext)',
      'InterviewDetailSections',
      'InterviewDetailStateShell',
      'InterviewStatusPanel',
      'InterviewTimelinePanel',
      'getInterviewApiFieldGapPolicy',
      'getInterviewReinviteFormGapPolicy',
      'renderInterviewActionButtons',
      'createEnterpriseInterviewSessionContext(session)',
    ],
  },
  {
    area: 'interview module adapter owns API/dev fixture boundary',
    content: source.interviewContract + source.interviewPolicy + source.interviewApiClient + source.interviewActions,
    owner: 'interviews contract/policy/api/action files',
    tokens: [
      'InterviewDetail',
      'InterviewApiFieldGapPolicy',
      'InterviewReinviteFormGapPolicy',
      'getInterviewReadSource()',
      'minimal_api_compatible',
      '再次邀约会沿用当前面试基础信息；如需重新填写面试安排，请等待后续功能开放。',
      'buildInterviewActionRequest(interview.interviewId, actionKey)',
      'resolveInterviewActionResult(result)',
    ],
  },
  {
    area: 'interview action result and safe refresh guard',
    content: source.interviewContract + source.interviewActions + source.interviewsBoard,
    owner: 'interview contract/action/page files',
    tokens: [
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'auditEvidenceSummary?: string',
      'executeEnterpriseInterviewAction(interview, action.key, sessionContext)',
      'if (!feedback.ok) {',
      'messageApi.info(feedback.message)',
      'messageApi.warning(feedback.message)',
      'messageApi.success(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'actionExecuted: true',
      'actionExecuted: false',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
];

const interviewOperationsSeamContracts = [
  {
    area: 'interview operations list view model owns enterprise operation fields',
    content: source.interviewContract + source.interviewMapper + source.interviewsConfig + source.interviewMock,
    owner: 'interviews contract/mapper/config/mock files',
    tokens: [
      'locationSummary: string',
      'latestActionSummary: string',
      'locationSummary: dto.addressOrLink ?? detail?.locationLabel ?? fieldGapPolicy.locationLabelFallback',
      'latestActionSummary: resolveInterviewLatestActionSummary(dto.status, detail?.latestNote)',
      'detail.locationLabel',
      'detail.latestNote',
      "dataIndex: 'locationSummary'",
      "dataIndex: 'latestActionSummary'",
    ],
  },
  {
    area: 'interview operations page consumes adapter view model only',
    content: source.interviewsBoard + source.interviewsConfig + source.interviewManagementAdapter + source.interviewActionRow,
    owner: 'interviews board/config/adapter/action row files',
    tokens: [
      'listInterviewRecords(interviewInitialQuery, sessionContext)',
      'getInterviewDetail(interviewId, sessionContext)',
      'createInterviewColumns',
      'InterviewActionRow',
      'getInterviewActionDescriptors(row.status)',
      'resolveEnterpriseInterviewActionPermission(action)',
    ],
  },
  {
    area: 'interview operations safe action result covers readiness and refresh',
    content: source.interviewContract + source.interviewActions + source.interviewsBoard + source.interviewPolicy,
    owner: 'interviews contract/action/page/policy files',
    tokens: [
      'safeMessage?: string',
      'refreshNeeded?: boolean',
      'auditEvidenceSummary?: string',
      'cancel_invitation',
      'mark_pending_interview',
      'mark_completed',
      'mark_passed',
      'mark_not_passed',
      'reinvite',
      'actionExecuted: true',
      'actionExecuted: false',
      'messageApi.success(feedback.message)',
      'await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)',
      'toReadableEnterpriseInterviewActionError(error.message)',
    ],
  },
];

const forbiddenUserFacingEngineeringTerms = [
  'API',
  '接口',
  'DTO',
  'mock',
  'fallback',
  'env',
  '字段缺口',
  'RBAC',
  '权限码',
  'session',
  'role',
  'permissionCode',
  'backend',
  'raw error',
  'statusCode',
  'internal',
  'diagnostics',
  'runtimeEnforced',
  'productionReady',
  'gapMatrix',
  'scopedRead',
  'reviewerScope',
  'reviewerDataScope',
  'policySource',
  'actionScope',
  'refreshNeeded',
  'auditLog',
  'auditTrail',
  'auditEvidence',
  'operationLog',
];

const forbiddenApplicationInterviewTruthCopy = [
  '投递模块已完成',
  '面试模块已完成',
  '生产闭环',
  '完整收口',
  '完成闭环',
  '平台线索池',
  '平台线索跟进状态',
];

const forbiddenRbacCompletionCopy = [
  '生产 RBAC 已全量启用',
  '生产RBAC已全量启用',
  '权限源已完成',
  '权限源已接入完成',
  '真实权限源已完成',
  '数据范围已完成',
  'RBAC 已生产可用',
  'RBAC已生产可用',
  '面试投递闭环完成',
  '投递面试闭环完成',
  '生产审计已完成',
  '审计日志已完成',
  '操作日志已生产可用',
  '审计闭环完成',
];

function collectQuotedCopy(content) {
  return [...content.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*[\u4e00-\u9fff][\s\S]*?)\1/g)]
    .map((match) => match[2])
    .filter((copy) => !copy.includes('\n'));
}

function getButtonBlock(content, label) {
  return [...content.matchAll(/<Button\b[\s\S]*?<\/Button>/g)]
    .map((match) => match[0])
    .find((block) => new RegExp(`>\\s*${label}\\s*<`).test(block));
}

function requireButtonContract({ area, content, label, permissionToken, danger = false }) {
  const buttonBlock = getButtonBlock(content, label);

  if (!buttonBlock) {
    violations.push(`${area} settings action button "${label}" must remain visible in the operation column.`);
    return;
  }

  if (!buttonBlock.includes('type="link"')) {
    violations.push(`${area} settings action button "${label}" must remain an Ant Design link button.`);
  }

  if (!buttonBlock.includes(`disabled={!${permissionToken}.enabled}`)) {
    violations.push(`${area} settings action button "${label}" must keep using ${permissionToken}.enabled.`);
  }

  if (danger && !/\bdanger\b/.test(buttonBlock)) {
    violations.push(`${area} settings action button "${label}" must remain danger.`);
  }
}

function requireTokensInContent({ area, content, owner, tokens }) {
  for (const token of tokens) {
    if (!content.includes(token)) {
      violations.push(`${owner} must keep ${area} token "${token}".`);
    }
  }
}

for (const requiredToken of [
  'verify-disability-rbac-readiness-cr.mjs',
  'verify-certification-readiness-gate.mjs',
]) {
  if (!source.packageJson.includes(requiredToken)) {
    violations.push(`package.json lint script must include "${requiredToken}".`);
  }
}

if (!source.enterpriseProtection.includes('hasEnterprisePermission(session, requiredPermission)')) {
  violations.push('enterprise-protection.ts must keep route access delegated to shared-kernel permissions.');
}

for (const [name, content] of [
  ['enterprise-navigation.ts', source.enterpriseNavigation],
  ['enterprise-protection.ts', source.enterpriseProtection],
  ['protected-page.tsx', source.protectedPage],
  ['no-permission-panel.tsx', source.noPermissionPanel],
  ['enterprise-shell.tsx', source.enterpriseShell],
]) {
  if (content.includes('session.permissions.includes(')) {
    violations.push(`${name} must not directly inspect session.permissions; use shared-kernel permission helpers.`);
  }
}

for (const landing of rbacFrontendConsumptionLanding) {
  const content = fs.readFileSync(path.join(workspaceRoot, landing.file), 'utf8');
  requireTokensInContent({
    area: `${landing.area} RBAC front-end consumption boundary`,
    content,
    owner: landing.file,
    tokens: landing.requiredTokens,
  });
}

requireTokensInContent({
  area: 'settings action facade',
  content: source.actionPermissionFacade,
  owner: 'enterprise-action-permission-facade.ts',
  tokens: [
    'interface EnterpriseActionPermissionReadinessInput',
    'permissions?: readonly unknown[]',
    'dataScope?: unknown',
    'resolveEnterpriseSettingsActionPermission',
    'enabled: true',
  ],
});

for (const contract of restrictedActionFeedbackContracts) {
  requireTokensInContent(contract);
}

for (const contract of noPermissionRouteContracts) {
  requireTokensInContent(contract);
}

for (const contract of actionConsumptionContracts) {
  requireTokensInContent(contract);
}

for (const contract of safeErrorBoundaryContracts) {
  requireTokensInContent(contract);
}

for (const contract of actionViewModelContract) {
  requireTokensInContent(contract);
}

for (const contract of adapterFacadePreflightContracts) {
  requireTokensInContent(contract);
}

for (const contract of scopedFieldFacadePreflightContracts) {
  requireTokensInContent(contract);
}

for (const contract of dataScopeActionReadinessContracts) {
  requireTokensInContent(contract);
}

for (const contract of applicationInterviewTruthGateContracts) {
  requireTokensInContent(contract);
}

for (const contract of writeActionConsumptionBoundaryContracts) {
  requireTokensInContent(contract);
}

for (const contract of uowActionRefreshReadinessContracts) {
  requireTokensInContent(contract);
}

for (const contract of actionUowSmokeChecklistContracts) {
  requireTokensInContent(contract);
}

for (const contract of reinviteSmokeConsumptionContracts) {
  requireTokensInContent(contract);
}

for (const contract of actionSessionUxSmokeContracts) {
  requireTokensInContent(contract);
}

for (const contract of dataScopeAuditUxPackContracts) {
  requireTokensInContent(contract);
}

for (const contract of actionResultConsumptionGuardContracts) {
  requireTokensInContent(contract);
}

for (const contract of runtimeActionFeedbackSmokeContracts) {
  requireTokensInContent(contract);
}

for (const contract of productionReadinessDeltaContracts) {
  requireTokensInContent(contract);
}

for (const contract of realConsumptionPackContracts) {
  requireTokensInContent(contract);
}

for (const contract of realConsumptionSmokePackContracts) {
  requireTokensInContent(contract);
}

for (const contract of runtimeEnforcementReadinessContracts) {
  requireTokensInContent(contract);
}

for (const contract of interviewModuleFoundationContracts) {
  requireTokensInContent(contract);
}

for (const contract of interviewOperationsSeamContracts) {
  requireTokensInContent(contract);
}

for (const { area, content, buttons } of settingsActionButtonContracts) {
  if (!content.includes("fixed: 'right'")) {
    violations.push(`${area} operation column must remain fixed to the right.`);
  }

  for (const contract of buttons) {
    requireButtonContract({ area, content, ...contract });
  }
}

for (const [name, content] of [
  ['dashboard/page.tsx', source.dashboardPage],
  ['company/page.tsx', source.companyPage],
  ['jobs/page.tsx', source.jobsPage],
  ['jobs/new/page.tsx', source.jobNewPage],
  ['jobs/[jobId]/edit/page.tsx', source.jobEditPage],
  ['applications/page.tsx', source.applicationsPage],
  ['interviews/page.tsx', source.interviewsPage],
  ['settings/accounts/page.tsx', source.accountsPage],
  ['settings/roles/page.tsx', source.rolesPage],
]) {
  if (!content.includes('ProtectedEnterprisePage') || !content.includes('requiredPermission={EnterprisePermissionCode.')) {
    violations.push(`${name} must keep route permission consumption inside ProtectedEnterprisePage.`);
  }
}

requireTokensInContent({
  area: 'certification gate derived from onboarding adapter',
  content: source.jobAuth,
  owner: 'job-management-auth.ts',
  tokens: [
    'getCurrentCompanyOnboarding',
    'createCompanyOnboardingSessionContext',
    'canManageEnterpriseJobsFromOnboardingState',
    'enterpriseJobCertificationRequiredMessage',
  ],
});

if (source.jobAuth.includes('session.company.authStatus === CompanyAuthStatus.Approved')) {
  violations.push('job-management-auth.ts must not use the development session authStatus as the job publish gate.');
}

if (!source.jobsBoard.includes('messageApi.warning(enterpriseJobCertificationRequiredMessage)')) {
  violations.push('jobs-management-board.tsx must keep publish entry certification block copy "请先完成企业认证".');
}

if (!source.jobPublishPage.includes('title={enterpriseJobCertificationRequiredMessage}')) {
  violations.push('job-publish-page.tsx must keep direct-page certification block copy "请先完成企业认证".');
}

for (const [name, content] of [
  ['company-profile-board.tsx', source.companyBoard],
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
]) {
  if (content.includes('fetch(') || content.includes('XMLHttpRequest')) {
    violations.push(`${name} must not directly fetch; use adapter/facade boundaries.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
  ['company-profile-board.tsx', source.companyBoard],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  for (const forbiddenPattern of [
    /session\.account\.role\s*[!=]=/,
    /session\.role\s*[!=]=/,
    /user\.role\s*[!=]=/,
    /session\.permissions\.includes\(/,
    /permissions\.includes\(/,
    /permissionCode\s*[!=]=/,
    /EnterprisePermissionCode\.[A-Za-z]+/,
    /role\s*===\s*['"`](hr|admin|管理员|HR)['"`]/i,
    /role\s*!==\s*['"`](hr|admin|管理员|HR)['"`]/i,
  ]) {
    if (forbiddenPattern.test(content)) {
      violations.push(`${name} must not hardcode role checks; use shared permission/certification helpers.`);
    }
  }
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  for (const forbiddenPattern of [
    /statusCode/,
    /response\.status\s*={2,3}\s*40[13]/,
    /error\.status\s*={2,3}\s*40[13]/,
    /['"`]40[13]['"`]/,
    /raw backend/i,
    /backend error/i,
    /internal server error/i,
    /diagnostics/i,
    /runtimeEnforced/,
    /productionReady/,
    /gapMatrix/,
  ]) {
    if (forbiddenPattern.test(content)) {
      violations.push(`${name} must not derive user-facing RBAC/error copy from raw status or backend fields; use adapter/facade safe messages.`);
    }
  }
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  for (const forbiddenPattern of [
    /session\??\.permissions/,
    /\bpermissions\??\.includes\(/,
    /EnterprisePermissionCode\.[A-Za-z]+/,
    /\bpermissionCode\b/,
    /\bdiagnostics\b/,
    /\bgapMatrix\b/,
    /\bruntimeEnforced\b/,
    /\bpolicySource\b/,
    /\bactionScope\b/,
    /\brealPermissionSource\b/,
    /\bblockerCounts\b/,
    /\bstatusCode\b/,
    /(?:response|error)\??\.status\s*={2,3}\s*40[13]/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.availableActions\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission|session)\??\.roles\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission|session)\??\.permissions\b/,
    /session\??\.dataScope/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.dataScope/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission|session)\??\.policySource\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.actionScope\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.auditLog\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.auditTrail\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.auditEvidence\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.operationLog\b/,
    /\bscopedRead\b/,
    /\breviewerScope\b/,
    /\breviewerDataScope\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.scope\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.scopedRead\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.reviewerScope\b/,
    /\b(?:raw|dto|response|apiResult|payload|permission|permissionResult|actionPermission)\??\.reviewerDataScope\b/,
  ]) {
    if (forbiddenPattern.test(content)) {
      violations.push(`${name} must keep future RBAC fields inside adapter/facade view models instead of page-level permission inference.`);
    }
  }
}

for (const [name, content] of [
  ['protected-page.tsx', source.protectedPage],
  ['enterprise-shell.tsx', source.enterpriseShell],
  ['company-profile-board.tsx', source.companyBoard],
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['delivery-actions.ts', source.deliveryActions],
  ['delivery-mapper.ts', source.deliveryMapper],
  ['delivery-mock.ts', source.deliveryMock],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
  ['interview-actions.ts', source.interviewActions],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  const userFacingCopies = collectQuotedCopy(content);
  for (const token of forbiddenUserFacingEngineeringTerms) {
    if (userFacingCopies.some((copy) => copy.includes(token))) {
      violations.push(`${name} must not expose engineering token "${token}" in user-facing copy.`);
    }
  }
  for (const token of forbiddenApplicationInterviewTruthCopy) {
    if (userFacingCopies.some((copy) => copy.includes(token))) {
      violations.push(`${name} must not expose misleading application/interview truth-gate copy "${token}".`);
    }
  }
  for (const token of forbiddenRbacCompletionCopy) {
    if (userFacingCopies.some((copy) => copy.includes(token))) {
      violations.push(`${name} must not expose misleading RBAC/data-scope completion copy "${token}".`);
    }
  }
}

for (const [name, content] of [
  ['enterprise-protection.ts', source.enterpriseProtection],
  ['company-onboarding-adapter.ts', source.companyAdapter],
  ['company-onboarding-api-adapter.ts', source.companyApiAdapter],
  ['company-onboarding-audit-flags.ts', source.companyAuditFlags],
  ['company-onboarding-constants.ts', source.companyConstants],
  ['company-onboarding-model.ts', source.companyModel],
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['delivery-actions.ts', source.deliveryActions],
  ['interview-actions.ts', source.interviewActions],
]) {
  if (/\/\/.*[\u4e00-\u9fff]|\/\*[\s\S]*?[\u4e00-\u9fff][\s\S]*?\*\//.test(content)) {
    violations.push(`${name} must not keep Chinese implementation comments in certification/RBAC/action boundaries.`);
  }
}

requireTokensInContent({
  area: 'job action permission placeholder helper',
  content: source.jobsConfig,
  owner: 'jobs-management-board.config.tsx',
  tokens: [
    'resolveJobActionViewModel(row, \'edit\')',
    'resolveJobActionViewModel(row, \'submit_for_review\')',
    'resolveJobActionViewModel(row, \'publish\')',
    'resolveJobActionViewModel(row, \'unpublish\')',
    'resolveJobActionViewModel(row, \'delete\')',
    'submitAction.disabledReason',
  ],
});

requireTokensInContent({
  area: 'job action permission facade',
  content: source.jobsConfig,
  owner: 'jobs-management-board.config.tsx',
  tokens: [
    'resolveJobActionViewModel',
    'return resolveEnterpriseJobActionPermission({ job, action });',
  ],
});

for (const requiredToken of [
  'ApplicationActionRow',
  'buildApplicationActionRowItems',
  'delivery.availableActions',
  'danger: true',
  'resolveEnterpriseApplicationActionPermission',
  'prepareEnterpriseDeliveryAction',
]) {
  if (
    !source.applicationActionRow.includes(requiredToken)
    && !source.applicationsConfig.includes(requiredToken)
    && !source.applicationsBoard.includes(requiredToken)
  ) {
    violations.push(`applications action RBAC placeholder boundary must keep token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'InterviewActionRow',
  'getInterviewActionDescriptors(row.status)',
  'getInterviewActionExecutionReadiness',
  'actionDescriptor.disabledReason',
  'resolveEnterpriseInterviewActionPermission',
  'executeEnterpriseInterviewAction',
]) {
  if (
    !source.interviewActionRow.includes(requiredToken)
    && !source.interviewsConfig.includes(requiredToken)
    && !source.interviewActions.includes(requiredToken)
    && !source.interviewsBoard.includes(requiredToken)
  ) {
    violations.push(`interviews action RBAC placeholder boundary must keep token "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['delivery-actions.ts', source.deliveryActions],
  ['interview-actions.ts', source.interviewActions],
]) {
  if (!content.includes('actionExecuted: false')) {
    violations.push(`${name} must keep no-pseudo-success feedback while write actions are not enabled.`);
  }
  if (!content.includes('actionExecuted: true')) {
    violations.push(`${name} must only expose success after a real adapter/facade write returns successfully.`);
  }
  if (content.includes('waitForMockLatency') && !content.includes('actionExecuted: false')) {
    violations.push(`${name} must not turn mock latency branches into successful writes.`);
  }
}

if (!source.deliveryActions.includes('功能准备中，请稍后再试')) {
  violations.push('delivery-actions.ts must keep productized action readiness copy.');
}

if (violations.length > 0) {
  console.error('Enterprise disability RBAC readiness CR guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise disability RBAC readiness CR guard passed.');
