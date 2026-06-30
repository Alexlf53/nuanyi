import {
  ApplicationStatus,
  AuditStatus,
  CompanyAuthStatus,
  DeliveryLeadStatus,
  JobStatus,
  RiskLevel,
} from '../status';

export type StatusDomain = 'audit' | 'application' | 'job' | 'lead' | 'risk';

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
    description: '职位审核通过，可以由企业上架。',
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
    description: '企业正在处理该投递。',
  },
  [ApplicationStatus.ContinueProcessing]: {
    value: ApplicationStatus.ContinueProcessing,
    label: '继续处理中',
    tone: 'info',
    isTerminal: false,
    description: '企业或平台确认该投递继续处理。',
  },
  [ApplicationStatus.SuitablePendingInvite]: {
    value: ApplicationStatus.SuitablePendingInvite,
    label: '合适待邀约',
    tone: 'warning',
    isTerminal: false,
    description: '企业认为合适但尚未发起面试邀约。',
  },
  [ApplicationStatus.NotSuitable]: {
    value: ApplicationStatus.NotSuitable,
    label: '不合适',
    tone: 'muted',
    isTerminal: true,
    description: '企业或平台确认该投递不合适。',
  },
  [ApplicationStatus.Cancelled]: {
    value: ApplicationStatus.Cancelled,
    label: '已取消',
    tone: 'muted',
    isTerminal: true,
    description: '该投递已取消。',
  },
  [ApplicationStatus.CompanyTimeout]: {
    value: ApplicationStatus.CompanyTimeout,
    label: '企业超时未反馈',
    tone: 'warning',
    isTerminal: false,
    description: '企业超过配置时效仍未反馈，需要平台催办。',
  },
  [ApplicationStatus.InviteTimeout]: {
    value: ApplicationStatus.InviteTimeout,
    label: '合适超时未邀约',
    tone: 'warning',
    isTerminal: false,
    description: '合适待邀约超过配置时效，需要平台催办。',
  },
  [ApplicationStatus.PlatformFollowing]: {
    value: ApplicationStatus.PlatformFollowing,
    label: '平台客服催办中',
    tone: 'warning',
    isTerminal: false,
    description: '平台客服正在跟进或催办企业反馈。',
  },
  [ApplicationStatus.InterviewInvited]: {
    value: ApplicationStatus.InterviewInvited,
    label: '邀约面试',
    tone: 'success',
    isTerminal: false,
    description: '企业或平台已发起面试邀约。',
  },
  [ApplicationStatus.InterviewPendingUser]: {
    value: ApplicationStatus.InterviewPendingUser,
    label: '待求职者确认',
    tone: 'warning',
    isTerminal: false,
    description: '面试邀请等待求职者确认。',
  },
  [ApplicationStatus.InterviewAccepted]: {
    value: ApplicationStatus.InterviewAccepted,
    label: '已接受',
    tone: 'success',
    isTerminal: false,
    description: '求职者已接受面试邀请。',
  },
  [ApplicationStatus.InterviewRejected]: {
    value: ApplicationStatus.InterviewRejected,
    label: '已拒绝',
    tone: 'muted',
    isTerminal: true,
    description: '求职者已拒绝面试邀请。',
  },
  [ApplicationStatus.InterviewCompleted]: {
    value: ApplicationStatus.InterviewCompleted,
    label: '已完成',
    tone: 'success',
    isTerminal: true,
    description: '面试流程已完成。',
  },
};

export const applicationStatusLabelMap: Record<ApplicationStatus, string> =
  Object.fromEntries(
    Object.values(ApplicationStatus).map((status) => [
      status,
      applicationStatusMeta[status].label,
    ]),
  ) as Record<ApplicationStatus, string>;

export const deliveryLeadStatusMeta: Record<
  DeliveryLeadStatus,
  StatusMeta<DeliveryLeadStatus>
> = {
  [DeliveryLeadStatus.New]: {
    value: DeliveryLeadStatus.New,
    label: '新线索',
    tone: 'info',
    isTerminal: false,
    description: '投递成功后生成的新平台线索。',
  },
  [DeliveryLeadStatus.PendingFollow]: {
    value: DeliveryLeadStatus.PendingFollow,
    label: '待客服跟进',
    tone: 'warning',
    isTerminal: false,
    description: '线索等待客服联系或处理。',
  },
  [DeliveryLeadStatus.ContactedUser]: {
    value: DeliveryLeadStatus.ContactedUser,
    label: '已联系求职者',
    tone: 'info',
    isTerminal: false,
    description: '客服已联系求职者。',
  },
  [DeliveryLeadStatus.UserUnreachable]: {
    value: DeliveryLeadStatus.UserUnreachable,
    label: '联系不上求职者',
    tone: 'warning',
    isTerminal: false,
    description: '客服暂时无法联系求职者。',
  },
  [DeliveryLeadStatus.UserConfirmedNeed]: {
    value: DeliveryLeadStatus.UserConfirmedNeed,
    label: '已确认求职需求',
    tone: 'success',
    isTerminal: false,
    description: '求职者需求已确认，等待企业反馈。',
  },
  [DeliveryLeadStatus.UserNotLooking]: {
    value: DeliveryLeadStatus.UserNotLooking,
    label: '求职者暂不找工作',
    tone: 'muted',
    isTerminal: true,
    description: '求职者当前无求职意愿。',
  },
  [DeliveryLeadStatus.WaitingCompany]: {
    value: DeliveryLeadStatus.WaitingCompany,
    label: '等待企业反馈',
    tone: 'warning',
    isTerminal: false,
    description: '线索已进入等待企业反馈阶段。',
  },
  [DeliveryLeadStatus.CompanyTimeout]: {
    value: DeliveryLeadStatus.CompanyTimeout,
    label: '企业超时未反馈',
    tone: 'warning',
    isTerminal: false,
    description: '企业超过配置时效仍未反馈。',
  },
  [DeliveryLeadStatus.InviteTimeout]: {
    value: DeliveryLeadStatus.InviteTimeout,
    label: '合适超时未邀约',
    tone: 'warning',
    isTerminal: false,
    description: '合适待邀约超过配置时效。',
  },
  [DeliveryLeadStatus.CompanyUrged]: {
    value: DeliveryLeadStatus.CompanyUrged,
    label: '已催办企业',
    tone: 'info',
    isTerminal: false,
    description: '客服已催办企业处理。',
  },
  [DeliveryLeadStatus.CompanyFeedbackReceived]: {
    value: DeliveryLeadStatus.CompanyFeedbackReceived,
    label: '企业已反馈',
    tone: 'success',
    isTerminal: false,
    description: '企业已经给出反馈。',
  },
  [DeliveryLeadStatus.StatusOverridden]: {
    value: DeliveryLeadStatus.StatusOverridden,
    label: '已代录业务状态',
    tone: 'info',
    isTerminal: false,
    description: '平台客服已代录投递或面试状态。',
  },
  [DeliveryLeadStatus.Done]: {
    value: DeliveryLeadStatus.Done,
    label: '跟进完成',
    tone: 'success',
    isTerminal: true,
    description: '该线索跟进已完成。',
  },
  [DeliveryLeadStatus.NextFollowScheduled]: {
    value: DeliveryLeadStatus.NextFollowScheduled,
    label: '设置下次催办',
    tone: 'info',
    isTerminal: false,
    description: '已设置下一次跟进或催办时间。',
  },
  [DeliveryLeadStatus.RiskFlagged]: {
    value: DeliveryLeadStatus.RiskFlagged,
    label: '标记风控或低活跃',
    tone: 'danger',
    isTerminal: false,
    description: '线索已被标记为风险或低活跃。',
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

export type StatusValueByDomain = {
  audit: AuditStatus;
  application: ApplicationStatus;
  job: JobStatus;
  lead: DeliveryLeadStatus;
  risk: RiskLevel;
};

export const statusMetaByDomain = {
  audit: auditStatusMeta,
  application: applicationStatusMeta,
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
