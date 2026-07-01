export enum ApplicationStatus {
  Submitted = 'submitted',
  Viewed = 'viewed',
  /** @deprecated 简历匹配状态不再保留“企业处理中”，仅保留历史兼容。 */
  Processing = 'processing',
  /** @deprecated 简历匹配状态不再保留“继续处理中”，企业应直接标记合适、不合适、取消或邀约面试。 */
  ContinueProcessing = 'continue_processing',
  SuitablePendingInvite = 'suitable_pending_invite',
  NotSuitable = 'not_suitable',
  Cancelled = 'cancelled',
  /** @deprecated 超时状态应迁移到 delivery_leads.status 或 SLA 待办，不再作为简历匹配状态新增使用。 */
  CompanyTimeout = 'company_timeout',
  /** @deprecated 超时状态应迁移到 delivery_leads.status 或 SLA 待办，不再作为简历匹配状态新增使用。 */
  InviteTimeout = 'invite_timeout',
  /** @deprecated 平台催办状态应迁移到 delivery_leads.status 或待办记录，不再作为简历匹配状态新增使用。 */
  PlatformFollowing = 'platform_following',
  InterviewInvited = 'interview_invited',
  /** @deprecated 面试确认状态应迁移到 interviews.status，不再作为简历匹配状态新增使用。 */
  InterviewPendingUser = 'interview_pending_user',
  /** @deprecated 面试确认状态应迁移到 interviews.status，不再作为简历匹配状态新增使用。 */
  InterviewAccepted = 'interview_accepted',
  /** @deprecated 面试确认状态应迁移到 interviews.status，不再作为简历匹配状态新增使用。 */
  InterviewRejected = 'interview_rejected',
  /** @deprecated 面试完成应迁移到 interviews.status，不再作为简历匹配状态新增使用。 */
  InterviewCompleted = 'interview_completed',
}
