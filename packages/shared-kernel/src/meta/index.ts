import {
  ApplicationStatus,
  AuditStatus,
  CompanyAuthStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  JobStatus,
  RiskLevel,
  RiskAction,
  RiskDispositionConclusion,
  RiskScenario,
  RiskStatus,
} from '../status';
import type { CompanyAlbumDisplayMetaDto, CompanyBenefitDisplayMetaDto, CompanyTalentDevelopmentDisplayMetaDto } from '../contracts';

export type StatusDomain =
  | 'audit'
  | 'application'
  | 'interview'
  | 'job'
  | 'lead'
  | 'risk';

export type StatusTone =
  | 'default'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'muted';

export interface StatusMeta<TStatus extends string = string> {
  value: TStatus;
  label: string;
  tone: StatusTone;
  isTerminal: boolean;
  description: string;
}

export const auditStatusMeta: Record<AuditStatus, StatusMeta<AuditStatus>> = {
  [AuditStatus.Submitted]: {
    value: AuditStatus.Submitted,
    label: '已提交',
    tone: 'info',
    isTerminal: false,
    description: '审核材料已提交，等待后续认证或平台处理。',
  },
  [AuditStatus.ThirdPartyPending]: {
    value: AuditStatus.ThirdPartyPending,
    label: '第三方认证中',
    tone: 'info',
    isTerminal: false,
    description: '企业或实名信息正在等待第三方认证结果。',
  },
  [AuditStatus.ThirdPartyPassed]: {
    value: AuditStatus.ThirdPartyPassed,
    label: '第三方认证通过',
    tone: 'success',
    isTerminal: false,
    description: '第三方认证已通过，等待平台人工审核。',
  },
  [AuditStatus.ThirdPartyFailed]: {
    value: AuditStatus.ThirdPartyFailed,
    label: '第三方认证失败',
    tone: 'danger',
    isTerminal: true,
    description: '第三方认证失败，需要重新提交或人工处理。',
  },
  [AuditStatus.PlatformPending]: {
    value: AuditStatus.PlatformPending,
    label: '平台待审核',
    tone: 'warning',
    isTerminal: false,
    description: '平台审核员需要处理该审核单。',
  },
  [AuditStatus.Approved]: {
    value: AuditStatus.Approved,
    label: '审核通过',
    tone: 'success',
    isTerminal: true,
    description: '平台审核通过，对应对象可进入后续业务流程。',
  },
  [AuditStatus.Rejected]: {
    value: AuditStatus.Rejected,
    label: '审核驳回',
    tone: 'danger',
    isTerminal: true,
    description: '平台审核驳回，需要展示驳回原因。',
  },
  [AuditStatus.RiskReview]: {
    value: AuditStatus.RiskReview,
    label: '风控人工复核',
    tone: 'warning',
    isTerminal: false,
    description: '对象命中高风险，需要平台人工复核。',
  },
};

export const companyAuthStatusMetaMap: Record<
  CompanyAuthStatus,
  StatusMeta<CompanyAuthStatus>
> = {
  [AuditStatus.Submitted]: auditStatusMeta[AuditStatus.Submitted],
  [AuditStatus.ThirdPartyPending]: auditStatusMeta[AuditStatus.ThirdPartyPending],
  [AuditStatus.ThirdPartyPassed]: auditStatusMeta[AuditStatus.ThirdPartyPassed],
  [AuditStatus.ThirdPartyFailed]: auditStatusMeta[AuditStatus.ThirdPartyFailed],
  [AuditStatus.PlatformPending]: auditStatusMeta[AuditStatus.PlatformPending],
  [AuditStatus.Approved]: auditStatusMeta[AuditStatus.Approved],
  [AuditStatus.Rejected]: {
    value: AuditStatus.Rejected,
    label: '审核驳回',
    tone: 'danger',
    isTerminal: false,
    description: '企业入驻审核驳回，需要展示驳回原因；当前最新驳回记录仍允许平台改判通过。',
  },
  [AuditStatus.RiskReview]: auditStatusMeta[AuditStatus.RiskReview],
};

export function getCompanyAuthStatusMeta(
  status: CompanyAuthStatus,
): StatusMeta<CompanyAuthStatus> {
  return companyAuthStatusMetaMap[status];
}

export const jobStatusMeta: Record<JobStatus, StatusMeta<JobStatus>> = {
  [JobStatus.Draft]: {
    value: JobStatus.Draft,
    label: '草稿',
    tone: 'muted',
    isTerminal: false,
    description: '企业已保存职位草稿，尚未提交平台审核。',
  },
  [JobStatus.PendingAudit]: {
    value: JobStatus.PendingAudit,
    label: '待平台审核',
    tone: 'warning',
    isTerminal: false,
    description: '职位已提交平台审核，暂不能上架。',
  },
  [JobStatus.AuditRejected]: {
    value: JobStatus.AuditRejected,
    label: '审核驳回',
    tone: 'danger',
    isTerminal: false,
    description: '职位审核被驳回，修改后可再次提交审核。',
  },
  [JobStatus.Approved]: {
    value: JobStatus.Approved,
    label: '审核通过',
    tone: 'success',
    isTerminal: false,
    description: '职位审核通过，进入小程序职位流。',
  },
  [JobStatus.Published]: {
    value: JobStatus.Published,
    label: '已上架',
    tone: 'success',
    isTerminal: false,
    description: '职位已上架，可进入小程序职位流。',
  },
  [JobStatus.Offline]: {
    value: JobStatus.Offline,
    label: '已下架',
    tone: 'muted',
    isTerminal: false,
    description: '职位已下架，不进入小程序职位流；再次发布需重新审核。',
  },
};

export const applicationStatusMeta: Record<
  ApplicationStatus,
  StatusMeta<ApplicationStatus>
> = {
  [ApplicationStatus.Submitted]: {
    value: ApplicationStatus.Submitted,
    label: '已投递',
    tone: 'info',
    isTerminal: false,
    description: '求职者已成功投递，等待企业处理。',
  },
  [ApplicationStatus.Viewed]: {
    value: ApplicationStatus.Viewed,
    label: '企业已查看',
    tone: 'info',
    isTerminal: false,
    description: '企业已打开投递详情。',
  },
  [ApplicationStatus.Processing]: {
    value: ApplicationStatus.Processing,
    label: '企业处理中',
    tone: 'info',
    isTerminal: false,
    description: '历史兼容状态；新写入应直接使用“合适”“不合适”“已取消”或“已邀约面试”。',
  },
  [ApplicationStatus.ContinueProcessing]: {
    value: ApplicationStatus.ContinueProcessing,
    label: '继续处理中',
    tone: 'info',
    isTerminal: false,
    description: '历史兼容状态；简历匹配状态不再保留“继续处理中”。',
  },
  [ApplicationStatus.SuitablePendingInvite]: {
    value: ApplicationStatus.SuitablePendingInvite,
    label: '合适',
    tone: 'warning',
    isTerminal: false,
    description: '企业或平台确认该简历匹配，后续可发起面试邀约。',
  },
  [ApplicationStatus.NotSuitable]: {
    value: ApplicationStatus.NotSuitable,
    label: '不合适',
    tone: 'muted',
    isTerminal: true,
    description: '企业或平台确认该简历不匹配。',
  },
  [ApplicationStatus.Cancelled]: {
    value: ApplicationStatus.Cancelled,
    label: '已取消',
    tone: 'muted',
    isTerminal: true,
    description: '该次简历匹配已取消。',
  },
  [ApplicationStatus.CompanyTimeout]: {
    value: ApplicationStatus.CompanyTimeout,
    label: '企业超时未反馈',
    tone: 'warning',
    isTerminal: false,
    description: '历史兼容状态；新写入应使用平台线索/SLA 状态表达企业超时未反馈。',
  },
  [ApplicationStatus.InviteTimeout]: {
    value: ApplicationStatus.InviteTimeout,
    label: '合适超时未邀约',
    tone: 'warning',
    isTerminal: false,
    description: '历史兼容状态；新写入应使用平台线索/SLA 状态表达合适超时未邀约。',
  },
  [ApplicationStatus.PlatformFollowing]: {
    value: ApplicationStatus.PlatformFollowing,
    label: '平台客服催办中',
    tone: 'warning',
    isTerminal: false,
    description: '历史兼容状态；新写入应使用平台线索或待办记录表达客服催办。',
  },
  [ApplicationStatus.InterviewInvited]: {
    value: ApplicationStatus.InterviewInvited,
    label: '已邀约面试',
    tone: 'success',
    isTerminal: false,
    description: '企业或平台已发起面试邀约；后续确认、接受、拒绝、取消、完成属于面试状态。',
  },
  [ApplicationStatus.InterviewPendingUser]: {
    value: ApplicationStatus.InterviewPendingUser,
    label: '待求职者确认',
    tone: 'warning',
    isTerminal: false,
    description: '历史兼容状态；新写入应使用 interviews.status 的“待确认”。',
  },
  [ApplicationStatus.InterviewAccepted]: {
    value: ApplicationStatus.InterviewAccepted,
    label: '已接受',
    tone: 'success',
    isTerminal: false,
    description: '历史兼容状态；新写入应使用 interviews.status 的“已接受”。',
  },
  [ApplicationStatus.InterviewRejected]: {
    value: ApplicationStatus.InterviewRejected,
    label: '已拒绝',
    tone: 'muted',
    isTerminal: true,
    description: '历史兼容状态；新写入应使用 interviews.status 的“已拒绝”。',
  },
  [ApplicationStatus.InterviewCompleted]: {
    value: ApplicationStatus.InterviewCompleted,
    label: '已完成',
    tone: 'success',
    isTerminal: true,
    description: '历史兼容状态；面试完成应写入 interviews.status，不再作为简历匹配状态。',
  },
};

export const applicationStatusLabelMap: Record<ApplicationStatus, string> =
  Object.fromEntries(
    Object.values(ApplicationStatus).map((status) => [
      status,
      applicationStatusMeta[status].label,
    ]),
  ) as Record<ApplicationStatus, string>;

export const interviewStatusMeta: Record<
  InterviewStatus,
  StatusMeta<InterviewStatus>
> = {
  [InterviewStatus.PendingConfirmation]: {
    value: InterviewStatus.PendingConfirmation,
    label: '待确认',
    tone: 'warning',
    isTerminal: false,
    description: '企业已发出面试邀约，等待求职者接受或拒绝。',
  },
  [InterviewStatus.Accepted]: {
    value: InterviewStatus.Accepted,
    label: '已接受',
    tone: 'success',
    isTerminal: false,
    description: '求职者已接受本轮面试邀约。',
  },
  [InterviewStatus.Rejected]: {
    value: InterviewStatus.Rejected,
    label: '已拒绝',
    tone: 'muted',
    isTerminal: true,
    description: '求职者已拒绝本轮面试邀约；企业可再次发起新一轮面试邀约。',
  },
  [InterviewStatus.Cancelled]: {
    value: InterviewStatus.Cancelled,
    label: '已取消',
    tone: 'muted',
    isTerminal: true,
    description: '本轮面试已取消；企业可再次发起新一轮面试邀约。',
  },
  [InterviewStatus.Expired]: {
    value: InterviewStatus.Expired,
    label: '已超时',
    tone: 'warning',
    isTerminal: true,
    description: '求职者超时未确认本轮面试；企业可再次发起新一轮面试邀约。',
  },
  [InterviewStatus.PendingInterview]: {
    value: InterviewStatus.PendingInterview,
    label: '待面试',
    tone: 'info',
    isTerminal: false,
    description: '求职者已接受邀约，等待面试发生。',
  },
  [InterviewStatus.Completed]: {
    value: InterviewStatus.Completed,
    label: '已完成',
    tone: 'success',
    isTerminal: false,
    description: '本轮面试已完成，等待企业录入面试结果。',
  },
  [InterviewStatus.Passed]: {
    value: InterviewStatus.Passed,
    label: '面试通过',
    tone: 'success',
    isTerminal: true,
    description: '本轮面试结果为通过；企业可再次发起新一轮面试邀约。',
  },
  [InterviewStatus.NotPassed]: {
    value: InterviewStatus.NotPassed,
    label: '暂未通过',
    tone: 'muted',
    isTerminal: true,
    description: '本轮面试结果为暂未通过；企业可再次发起新一轮面试邀约。',
  },
};

export const interviewStatusLabelMap: Record<InterviewStatus, string> =
  Object.fromEntries(
    Object.values(InterviewStatus).map((status) => [
      status,
      interviewStatusMeta[status].label,
    ]),
  ) as Record<InterviewStatus, string>;

export const deliveryLeadStatusMeta: Record<
  DeliveryLeadStatus,
  StatusMeta<DeliveryLeadStatus>
> = {
  [DeliveryLeadStatus.PendingAssignment]: {
    value: DeliveryLeadStatus.PendingAssignment,
    label: '待分配',
    tone: 'info',
    isTerminal: false,
    description: 'MVP 投递线索池主状态：新线索等待平台分配客服。',
  },
  [DeliveryLeadStatus.New]: {
    value: DeliveryLeadStatus.New,
    label: '新线索',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧投递线索池新线索状态；MVP 新写入应使用待分配。',
  },
  [DeliveryLeadStatus.PendingFollow]: {
    value: DeliveryLeadStatus.PendingFollow,
    label: '待跟进',
    tone: 'warning',
    isTerminal: false,
    description: 'MVP 投递线索池主状态：线索已分配，等待客服跟进。',
  },
  [DeliveryLeadStatus.Following]: {
    value: DeliveryLeadStatus.Following,
    label: '跟进中',
    tone: 'info',
    isTerminal: false,
    description: 'MVP 投递线索池主状态：客服已录入跟进内容，可继续追加跟进。',
  },
  [DeliveryLeadStatus.Completed]: {
    value: DeliveryLeadStatus.Completed,
    label: '已完单',
    tone: 'success',
    isTerminal: true,
    description: 'MVP 投递线索池主状态：线索已完单，完单原因单独存储。',
  },
  [DeliveryLeadStatus.ContactedUser]: {
    value: DeliveryLeadStatus.ContactedUser,
    label: '已联系求职者',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧联系结果状态；MVP 不把联系成功/失败写成线索主状态。',
  },
  [DeliveryLeadStatus.UserUnreachable]: {
    value: DeliveryLeadStatus.UserUnreachable,
    label: '联系不上求职者',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧联系结果状态；MVP 不把未接通写成线索主状态。',
  },
  [DeliveryLeadStatus.UserConfirmedNeed]: {
    value: DeliveryLeadStatus.UserConfirmedNeed,
    label: '已确认求职需求',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧跟进结果状态；MVP 需求确认写入跟进记录，不写主状态。',
  },
  [DeliveryLeadStatus.UserNotLooking]: {
    value: DeliveryLeadStatus.UserNotLooking,
    label: '求职者暂不找工作',
    tone: 'muted',
    isTerminal: true,
    description: 'Legacy：旧终态；MVP 用已完单加 completionReason 表达完单原因。',
  },
  [DeliveryLeadStatus.WaitingCompany]: {
    value: DeliveryLeadStatus.WaitingCompany,
    label: '等待企业反馈',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧等待企业状态；MVP 不作为投递线索池主状态。',
  },
  [DeliveryLeadStatus.CompanyTimeout]: {
    value: DeliveryLeadStatus.CompanyTimeout,
    label: '企业超时未反馈',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧超时状态；MVP SLA 只作为展示规则，不写回主状态。',
  },
  [DeliveryLeadStatus.InviteTimeout]: {
    value: DeliveryLeadStatus.InviteTimeout,
    label: '合适超时未邀约',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧超时状态；MVP SLA 只作为展示规则，不写回主状态。',
  },
  [DeliveryLeadStatus.CompanyUrged]: {
    value: DeliveryLeadStatus.CompanyUrged,
    label: '已催办企业',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧催办状态；MVP 催办内容应写入跟进记录。',
  },
  [DeliveryLeadStatus.CompanyFeedbackReceived]: {
    value: DeliveryLeadStatus.CompanyFeedbackReceived,
    label: '企业已反馈',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧反馈状态；MVP 不作为投递线索池主状态。',
  },
  [DeliveryLeadStatus.StatusOverridden]: {
    value: DeliveryLeadStatus.StatusOverridden,
    label: '已代录业务状态',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧代录状态；MVP 平台代录不改变线索池四态模型。',
  },
  [DeliveryLeadStatus.Done]: {
    value: DeliveryLeadStatus.Done,
    label: '跟进完成',
    tone: 'muted',
    isTerminal: true,
    description: 'Legacy：旧完成状态；MVP 新写入使用已完单。',
  },
  [DeliveryLeadStatus.NextFollowScheduled]: {
    value: DeliveryLeadStatus.NextFollowScheduled,
    label: '设置下次催办',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧下次跟进状态；MVP 下次跟进时间只作为字段。',
  },
  [DeliveryLeadStatus.RiskFlagged]: {
    value: DeliveryLeadStatus.RiskFlagged,
    label: '标记风控或低活跃',
    tone: 'muted',
    isTerminal: false,
    description: 'Legacy：旧风险标记状态；MVP 投递线索池不走风控主分支。',
  },
};

export const riskLevelMeta: Record<RiskLevel, StatusMeta<RiskLevel>> = {
  [RiskLevel.None]: {
    value: RiskLevel.None,
    label: '无风险',
    tone: 'success',
    isTerminal: false,
    description: '未命中风控规则。',
  },
  [RiskLevel.Low]: {
    value: RiskLevel.Low,
    label: '低风险',
    tone: 'warning',
    isTerminal: false,
    description: '允许继续，但需要打标记录。',
  },
  [RiskLevel.High]: {
    value: RiskLevel.High,
    label: '高风险',
    tone: 'danger',
    isTerminal: false,
    description: '需要阻断并进入人工复核。',
  },
};

export const riskStatusMeta: Record<RiskStatus, StatusMeta<RiskStatus>> = {
  [RiskStatus.Open]: { value: RiskStatus.Open, label: '待处置', tone: 'warning', isTerminal: false, description: '风险记录待人工处理。' },
  [RiskStatus.Processing]: { value: RiskStatus.Processing, label: '处理中', tone: 'info', isTerminal: false, description: '风险记录正在处置。' },
  [RiskStatus.Resolved]: { value: RiskStatus.Resolved, label: '已处置', tone: 'success', isTerminal: true, description: '风险处置已完成。' },
  [RiskStatus.Dismissed]: { value: RiskStatus.Dismissed, label: '已排除', tone: 'muted', isTerminal: true, description: '风险记录已确认不成立。' },
};

export const riskActionMeta: Record<RiskAction, Pick<StatusMeta, 'label' | 'tone' | 'description'>> = {
  [RiskAction.Tag]: { label: '标记', tone: 'warning', description: '记录风险标签。' },
  [RiskAction.Block]: { label: '阻断', tone: 'danger', description: '阻断当前业务动作。' },
  [RiskAction.Review]: { label: '人工复核', tone: 'info', description: '转入人工复核。' },
  [RiskAction.Allow]: { label: '放行', tone: 'success', description: '确认可继续处理。' },
  [RiskAction.Blacklist]: { label: '加入黑名单', tone: 'danger', description: '限制后续业务操作。' },
};

export const riskDispositionConclusionMeta: Record<
  RiskDispositionConclusion,
  Pick<StatusMeta, 'label' | 'tone' | 'description'>
> = {
  [RiskDispositionConclusion.Confirmed]: {
    label: '确认风险',
    tone: 'danger',
    description: '人工确认风险事件成立。',
  },
  [RiskDispositionConclusion.Dismissed]: {
    label: '排除风险',
    tone: 'muted',
    description: '人工确认风险事件不成立。',
  },
};

export const riskScenarioMeta: Record<RiskScenario, Pick<StatusMeta, 'label' | 'tone' | 'description'>> = {
  [RiskScenario.IdentityMismatch]: { label: '身份信息不一致', tone: 'warning', description: '身份或认证材料存在冲突。' },
  [RiskScenario.DuplicateSubmission]: { label: '重复提交', tone: 'info', description: '检测到重复业务提交。' },
  [RiskScenario.ProhibitedContent]: { label: '违规内容', tone: 'danger', description: '内容命中禁止规则。' },
  [RiskScenario.BlacklistHit]: { label: '黑名单命中', tone: 'danger', description: '对象命中黑名单规则。' },
  [RiskScenario.ManualReport]: { label: '人工上报', tone: 'warning', description: '由人工提交风险线索。' },
};

export const companyAlbumDisplayMeta: CompanyAlbumDisplayMetaDto = {
  maxItems: 12,
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
} as const;

export const companyBenefitDisplayMeta: CompanyBenefitDisplayMetaDto = {
  maxSelectedItems: 20,
  groups: [
    { code: 'insurance', label: '保险', items: [{ code: 'social_insurance_housing_fund', label: '五险一金' }, { code: 'supplemental_medical', label: '补充医疗保险' }, { code: 'accident_insurance', label: '意外险' }, { code: 'health_check', label: '定期体检' }] },
    { code: 'compensation', label: '薪资期权', items: [{ code: 'year_end_bonus', label: '年终奖' }, { code: 'performance_bonus', label: '绩效奖金' }, { code: 'guaranteed_salary', label: '保底工资' }, { code: 'base_salary_commission', label: '底薪加提成' }, { code: 'stock_options', label: '股票期权' }, { code: 'enterprise_annuity', label: '企业年金' }, { code: 'overtime_allowance', label: '加班补助' }, { code: 'night_shift_allowance', label: '夜班补助' }, { code: 'holiday_overtime_pay', label: '节假日加班费' }, { code: 'triple_holiday_pay', label: '法定节假日三薪' }] },
    { code: 'leave', label: '度假休假', items: [{ code: 'paid_annual_leave', label: '带薪年假' }, { code: 'employee_trip', label: '员工旅游' }] },
    { code: 'living', label: '生活补贴', items: [{ code: 'meals_provided', label: '包吃' }, { code: 'meal_allowance', label: '餐补' }, { code: 'snacks', label: '零食下午茶' }, { code: 'team_building', label: '团建聚餐' }, { code: 'accommodation_provided', label: '包住' }, { code: 'housing_allowance', label: '住房补贴' }, { code: 'work_uniform', label: '免费工装' }, { code: 'shuttle_bus', label: '免费班车' }, { code: 'communication_allowance', label: '通讯补贴' }, { code: 'heat_allowance', label: '高温补贴' }, { code: 'holiday_benefits', label: '节日福利' }, { code: 'birthday_benefits', label: '生日福利' }, { code: 'transportation_allowance', label: '交通补助' }] },
  ],
} as const;

export const companyTalentDevelopmentDisplayMeta: CompanyTalentDevelopmentDisplayMetaDto = {
  groups: [
    { code: 'promotion', field: 'promotionCodes', label: '晋升制度', items: [{ code: 'assessment_promotion', label: '考核晋升' }, { code: 'regular_promotion', label: '定期晋升' }, { code: 'career_path', label: '完善的晋升机制' }] },
    { code: 'incentive', field: 'incentiveCodes', label: '人才激励', items: [{ code: 'regular_salary_adjustment', label: '定期普调' }, { code: 'performance_salary_adjustment', label: '定期绩效调薪' }, { code: 'promotion_salary_increase', label: '晋级涨薪' }, { code: 'project_bonus', label: '项目奖金' }, { code: 'team_bonus', label: '团队奖金' }, { code: 'individual_bonus', label: '个人奖金' }, { code: 'performance_commission', label: '绩效提成' }, { code: 'stock_options', label: '股票期权' }, { code: 'talent_subsidy', label: '人才补贴' }] },
    { code: 'training', field: 'trainingCodes', label: '能力培养', items: [{ code: 'senior_junior_mentoring', label: '老员工带新' }, { code: 'one_to_one_mentor', label: '导师一对一' }, { code: 'paid_pre_job_training', label: '岗前带薪培训' }, { code: 'regular_internal_training', label: '内部定期培训' }, { code: 'professional_skills_training', label: '专业技能培训' }, { code: 'internal_course_resources', label: '内部课程资源' }, { code: 'expert_led_team', label: '大牛带队' }, { code: 'networking', label: '人脉积累' }, { code: 'domestic_overseas_study', label: '国内外进修' }, { code: 'campus_training', label: '校招培养' }] },
  ],
} as const;

export type StatusValueByDomain = {
  audit: AuditStatus;
  application: ApplicationStatus;
  interview: InterviewStatus;
  job: JobStatus;
  lead: DeliveryLeadStatus;
  risk: RiskLevel;
};

export const statusMetaByDomain = {
  audit: auditStatusMeta,
  application: applicationStatusMeta,
  interview: interviewStatusMeta,
  job: jobStatusMeta,
  lead: deliveryLeadStatusMeta,
  risk: riskLevelMeta,
} as const;

export function getStatusMeta<TDomain extends StatusDomain>(
  domain: TDomain,
  status: StatusValueByDomain[TDomain],
): StatusMeta<StatusValueByDomain[TDomain]> {
  const metadata = statusMetaByDomain[domain] as Record<
    StatusValueByDomain[TDomain],
    StatusMeta<StatusValueByDomain[TDomain]>
  >;

  return metadata[status];
}
