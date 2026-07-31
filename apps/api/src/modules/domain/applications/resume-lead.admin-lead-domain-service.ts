import {
  AdminApplicationLeadQueryDto,
  AdminApplicationLeadStatusCountsDto,
  ApplicationStatus,
  EnterpriseInterviewMethod,
  DeliveryLeadStatus,
  InterviewStatus,
} from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../common/dto/pagination.dto';
import {
  AdminLeadScope,
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  ResumeLeadRepositoryPort,
} from './resume-lead.contracts';
import { ResumeLeadApplicationDomainService } from './resume-lead.application-domain-service';
import { ResumeLeadInterviewDomainService } from './resume-lead.interview-domain-service';
import { ResumeLeadPrismaReadRepositoryPort } from './resume-lead.prisma-read-repository';
import { ResumeLeadPrismaWriteRepositoryPort } from './resume-lead.prisma-write-repository';

export type AdminLeadQuery = AdminApplicationLeadQueryDto;

export class ResumeLeadAdminLeadDomainService {
  constructor(
    private readonly repository: ResumeLeadRepositoryPort,
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null,
    private readonly writeRepository: ResumeLeadPrismaWriteRepositoryPort | null,
    private readonly applicationService: ResumeLeadApplicationDomainService,
    private readonly interviewService: ResumeLeadInterviewDomainService,
  ) {}

  listAdminLeads(scope: AdminLeadScope, query: AdminLeadQuery) {
    this.requireAdminScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const now = new Date();
    const applications = new Map(
      this.repository.listApplications().map((application) => [application.applicationId, application]),
    );
    const scopedLeads = this.repository
      .listLeads()
      .filter((lead) => isLeadInAdminScope(lead, scope));
    const filteredLeads = scopedLeads
      .filter((lead) => matchesAdminLeadQuery(lead, applications.get(lead.applicationId), query, now));
    const baseLeads = scopedLeads
      .filter((lead) => matchesAdminLeadBaseQuery(lead, applications.get(lead.applicationId), query, now));

    return {
      items: pageItems(filteredLeads, page, pageSize),
      pagination: toPageMeta(page, pageSize, filteredLeads.length),
      statusCounts: countAdminLeadStatuses(baseLeads),
    };
  }

  async listAdminLeadsRead(scope: AdminLeadScope, query: AdminLeadQuery) {
    this.requireAdminScope(scope);

    if (this.readRepository) {
      const page = normalizePage(query.page);
      const pageSize = normalizePageSize(query.pageSize);
      const now = new Date();
      const filteredModels = (await this.readRepository.listAdminLeadReadModels(query, now))
        .filter(({ lead }) => isLeadInAdminScope(lead, scope));
      const baseModels = (await this.readRepository.listAdminLeadReadModels(withoutStatus(query), now))
        .filter(({ lead }) => isLeadInAdminScope(lead, scope));

      return {
        items: pageItems(filteredModels.map(({ lead }) => lead), page, pageSize),
        pagination: toPageMeta(page, pageSize, filteredModels.length),
        statusCounts: countAdminLeadStatuses(baseModels.map(({ lead }) => lead)),
      };
    }

    return this.listAdminLeads(scope, query);
  }

  getAdminLead(scope: AdminLeadScope, leadId: string): { lead: ApplicationLeadRecord; application: ApplicationRecord } {
    this.requireAdminScope(scope);
    const lead = this.repository.getLeadById(leadId);

    if (!lead) {
      throw new Error('Lead not found');
    }

    const application = this.repository.getApplicationById(lead.applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    return { lead, application };
  }

  async getAdminLeadRead(
    scope: AdminLeadScope,
    leadId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getAdminLeadReadModel(leadId);

      if (!model) {
        throw new Error('Lead not found');
      }

      return model;
    }

    return this.getAdminLead(scope, leadId);
  }

  async getAdminLeadReadByApplicationId(
    scope: AdminLeadScope,
    applicationId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getAdminLeadReadModelByApplicationId(applicationId);

      if (!model) {
        throw new Error('Lead not found');
      }

      return model;
    }

    const lead = this.repository.getLeadByApplicationId(applicationId);
    if (!lead) {
      throw new Error('Lead not found');
    }

    const application = this.repository.getApplicationById(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    return { lead, application };
  }

  async assignAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { assignedTo: string | undefined },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);
    const assignedTo = this.requireAssignedTo(input.assignedTo);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);

    if (lead.leadStatus === DeliveryLeadStatus.Completed) {
      throw new Error('Completed lead cannot be assigned');
    }

    const now = new Date().toISOString();
    const updated = {
      ...lead,
      leadStatus: DeliveryLeadStatus.PendingFollow,
      statusStartedAt: now,
      assignedTo,
      assignedStaffId: assignedTo,
      latestRemark: '线索已分配，待客服跟进',
      updatedAt: now,
    };

    return this.persistAdminLeadUpdate({ lead: updated, application });
  }

  async followAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: {
      contactTarget: 'candidate' | 'enterprise';
      note: string | undefined;
      demandTags?: string[];
      nextFollowAt?: string;
    },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    const operatorId = this.requireAdminScope(scope);
    const note = this.requireFollowNote(input.note);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);

    if (lead.leadStatus === DeliveryLeadStatus.PendingAssignment) {
      throw new Error('Lead must be assigned before follow-up');
    }

    if (lead.leadStatus === DeliveryLeadStatus.Completed) {
      throw new Error('Completed lead cannot be followed');
    }

    const now = new Date().toISOString();
    const enteringFollowing = lead.leadStatus !== DeliveryLeadStatus.Following;
    const followRecord = {
      followId: `follow-${safeIdPart(lead.leadId)}-${Date.parse(now)}`,
      contactTarget: input.contactTarget,
      contactResult: 'follow_recorded',
      note,
      demandTags: input.demandTags ?? [],
      nextFollowAt: input.nextFollowAt,
      operatorId,
      createdAt: now,
    };
    const updated = {
      ...lead,
      leadStatus: DeliveryLeadStatus.Following,
      statusStartedAt: enteringFollowing ? now : lead.statusStartedAt,
      latestRemark: note,
      nextFollowAt: input.nextFollowAt,
      updatedAt: now,
      followRecords: [...lead.followRecords, followRecord],
    };

    return this.persistAdminLeadUpdate({ lead: updated, application, followRecord });
  }

  async completeAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { completionReason: string | undefined },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);
    const completionReason = this.requireCompletionReason(input.completionReason);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);

    if (lead.leadStatus !== DeliveryLeadStatus.Following) {
      throw new Error('Lead must be following before completion');
    }

    const now = new Date().toISOString();
    const updated = {
      ...lead,
      leadStatus: DeliveryLeadStatus.Completed,
      statusStartedAt: now,
      completionReason,
      latestRemark: `完单原因：${completionReason}`,
      updatedAt: now,
    };

    return this.persistAdminLeadUpdate({ lead: updated, application });
  }

  async unifiedFollowupAdminLead(
    scope: AdminLeadScope,
    applicationId: string,
    input: {
      contactTarget: 'candidate' | 'enterprise';
      note?: string;
      applicationStatus?: ApplicationStatus;
      interviewInfo?: {
        interviewTime?: string;
        interviewMethod?: EnterpriseInterviewMethod;
        interviewLink?: string;
        interviewLocation?: string;
        contactName?: string;
        contactMobile?: string;
        remark?: string;
      };
    },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord; interview?: ApplicationInterviewRecord }> {
    const operatorId = this.requireAdminScope(scope);
    const { lead, application } = await this.getAdminLeadForWriteByApplicationId(scope, applicationId);
    const note = input.note?.trim();
    const targetStatus = input.applicationStatus;
    const interviewUpdate = buildUnifiedFollowupInterviewUpdate(application, input, operatorId, note);
    const hasApplicationStatusChange = Boolean(targetStatus && targetStatus !== application.status);
    const hasInterviewChange = Boolean(interviewUpdate);

    if ((!note || note.length === 0) && !hasApplicationStatusChange && !hasInterviewChange) {
      throw new Error('至少提供跟进内容或新的投递状态');
    }

    if (note && lead.leadStatus === DeliveryLeadStatus.PendingAssignment) {
      throw new Error('Lead must be assigned before follow-up');
    }

    if (note && lead.leadStatus === DeliveryLeadStatus.Completed) {
      throw new Error('Completed lead cannot be followed');
    }

    const now = new Date().toISOString();
    let nextApplication = application;
    let nextInterview: ApplicationInterviewRecord | undefined;
    let interviewWriteMode: 'create' | 'update' | undefined;

    if (hasApplicationStatusChange && targetStatus) {
      if (!isPlatformOverrideApplicationStatus(targetStatus)) {
        throw new Error('当前状态不支持统一代录');
      }

      nextApplication = this.applicationService.buildPlatformOverrideApplication(
        application,
        operatorId,
        targetStatus,
        note ?? platformOverrideRemark(targetStatus),
      );
    }

    if (interviewUpdate) {
      interviewWriteMode = interviewUpdate.mode;
      nextInterview = interviewUpdate.record;
    }

    const followRecord = note
      ? {
        followId: `follow-${safeIdPart(lead.leadId)}-${Date.parse(now)}`,
        contactTarget: input.contactTarget,
        contactResult: 'follow_recorded',
        note,
        demandTags: [],
        operatorId,
        createdAt: now,
      }
      : undefined;
    const enteringFollowing = lead.leadStatus !== DeliveryLeadStatus.Following;
    const updatedLead: ApplicationLeadRecord = {
      ...lead,
      applicationStatus: nextApplication.status,
      leadStatus: followRecord ? DeliveryLeadStatus.Following : lead.leadStatus,
      statusStartedAt: followRecord && enteringFollowing ? now : lead.statusStartedAt,
      latestRemark: note ?? lead.latestRemark,
      updatedAt: now,
      followRecords: followRecord ? [...lead.followRecords, followRecord] : lead.followRecords,
    };

    if (this.writeRepository) {
      const persisted = await this.writeRepository.writeUnifiedAdminLeadFollowup({
        application: hasApplicationStatusChange ? nextApplication : undefined,
        lead: updatedLead,
        followRecord,
        ...(nextInterview && interviewWriteMode ? { interview: { mode: interviewWriteMode, record: nextInterview } } : {}),
      });

      return {
        lead: persisted.lead,
        application: persisted.application ?? nextApplication,
        ...(persisted.interview ? { interview: persisted.interview } : {}),
      };
    }

    if (hasApplicationStatusChange) {
      this.repository.saveApplication(nextApplication);
    }
    this.repository.saveLead(updatedLead);
    if (nextInterview) {
      this.repository.saveInterview(nextInterview);
    }

    return {
      lead: updatedLead,
      application: nextApplication,
      ...(nextInterview ? { interview: nextInterview } : {}),
    };
  }

  async overrideAdminApplicationStatus(
    scope: AdminLeadScope,
    leadId: string,
    input: {
      targetStatus: string;
      reason: string;
      operatorName: string;
      contactTarget?: 'candidate' | 'enterprise';
      interviewStatus?: string;
      interviewInfo?: {
        interviewTime?: string;
        interviewMethod?: EnterpriseInterviewMethod;
        interviewLink?: string;
        interviewLocation?: string;
        contactName?: string;
        contactMobile?: string;
        remark?: string;
      };
    },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord; interview?: ApplicationInterviewRecord }> {
    const operatorId = this.requireAdminScope(scope);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);
    const remark = `${input.operatorName}：${input.reason}`;

    if (input.targetStatus === ApplicationStatus.InterviewInvited) {
      const invited = await this.applicationService.inviteEnterpriseApplicationInterview(
        { companyId: application.companyId, accountId: operatorId },
        application.applicationId,
        {
          interviewTime: input.interviewInfo?.interviewTime,
          interviewMethod: input.interviewInfo?.interviewMethod,
          interviewLink: input.interviewInfo?.interviewLink,
          interviewLocation: input.interviewInfo?.interviewLocation,
          contactName: input.interviewInfo?.contactName,
          contactMobile: input.interviewInfo?.contactMobile,
          remark: input.interviewInfo?.remark ?? remark,
        },
      );
      const updatedLead = await this.appendOverrideFollowRecord({
        leadId,
        lead,
        application: invited.application,
        operatorId,
        remark,
        contactTarget: input.contactTarget,
      });
      return {
        lead: updatedLead,
        application: invited.application,
        interview: invited.interview,
      };
    }

    const targetInterviewStatus = resolveOverrideInterviewStatus(input.targetStatus, input.interviewStatus);
    if (targetInterviewStatus) {
      const interviewPage = this.readRepository
        ? await this.interviewService.listAdminInterviewsRead({ page: 1, pageSize: 50 })
        : this.interviewService.listAdminInterviews({ page: 1, pageSize: 50 });
      const interviewModel = interviewPage.items.find(
        (item) => item.application.applicationId === application.applicationId,
      );
      if (!interviewModel) {
        throw new Error('当前投递暂无可代录的面试记录');
      }
      const interview = await this.interviewService.transitionAdminInterview(scope, interviewModel.interview.interviewId, {
        status: targetInterviewStatus,
        remark,
      });
      const currentApplication = this.repository.getApplicationById(application.applicationId) ?? application;
      const updatedLead = await this.appendOverrideFollowRecord({
        leadId,
        lead,
        application: currentApplication,
        operatorId,
        remark,
        contactTarget: input.contactTarget,
      });
      return {
        lead: updatedLead,
        application: currentApplication,
        interview,
      };
    }

    const now = new Date().toISOString();
    const updatedApplication: ApplicationRecord = {
      ...application,
      status: input.targetStatus as ApplicationStatus,
      statusSource: 'platform',
      sourceOperator: operatorId,
      updatedAt: now,
      statusHistory: [
        ...application.statusHistory,
        {
          historyId: `application-history-${safeIdPart(application.applicationId)}-${Date.parse(now)}`,
          fromStatus: application.status,
          toStatus: input.targetStatus as ApplicationStatus,
          sourceType: 'platform',
          operatorId,
          remark,
          createdAt: now,
        },
      ],
    };

    const persistedApplication = await this.applicationService.updateApplicationStatus(updatedApplication);
    const updatedLead = await this.appendOverrideFollowRecord({
      leadId,
      lead,
      application: persistedApplication,
      operatorId,
      remark,
      contactTarget: input.contactTarget,
    });
    return {
      lead: updatedLead,
      application: persistedApplication,
    };
  }

  private async appendOverrideFollowRecord(input: {
    leadId: string;
    lead: ApplicationLeadRecord;
    application: ApplicationRecord;
    operatorId: string;
    remark: string;
    contactTarget?: 'candidate' | 'enterprise';
  }): Promise<ApplicationLeadRecord> {
    const now = new Date().toISOString();
    const currentLead = this.repository.getLeadById(input.leadId) ?? input.lead;
    const enteringFollowing = currentLead.leadStatus !== DeliveryLeadStatus.Following;
    const followRecord = {
      followId: `lead-follow-${safeIdPart(currentLead.leadId)}-${Date.parse(now)}`,
      contactTarget: input.contactTarget ?? 'candidate',
      contactResult: 'platform_override',
      note: input.remark,
      demandTags: [],
      operatorId: input.operatorId,
      createdAt: now,
    };
    const updatedLead = {
      ...currentLead,
      applicationStatus: input.application.status,
      leadStatus: DeliveryLeadStatus.Following,
      statusStartedAt: enteringFollowing ? now : currentLead.statusStartedAt,
      latestRemark: input.remark,
      updatedAt: now,
      followRecords: [...currentLead.followRecords, followRecord],
    };

    return (await this.persistAdminLeadUpdate({
      lead: updatedLead,
      application: input.application,
      followRecord,
    })).lead;
  }

  private requireAdminScope(scope: AdminLeadScope): string {
    const accountId = scope.accountId?.trim();

    if (!accountId) {
      throw new Error('Admin scope is required');
    }

    return accountId;
  }

  private requireAssignedTo(assignedTo: string | undefined): string {
    const normalized = assignedTo?.trim();

    if (!normalized) {
      throw new Error('Assigned staff is required');
    }

    return normalized;
  }

  private requireFollowNote(note: string | undefined): string {
    const normalized = note?.trim();

    if (!normalized) {
      throw new Error('Follow-up note is required');
    }

    return normalized;
  }

  private requireCompletionReason(completionReason: string | undefined): string {
    const normalized = completionReason?.trim();

    if (!normalized) {
      throw new Error('Completion reason is required');
    }

    return normalized;
  }

  private async getAdminLeadForWrite(
    scope: AdminLeadScope,
    leadId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getAdminLeadReadModel(leadId);

      if (!model) {
        throw new Error('Lead not found');
      }

      return model;
    }

    return this.getAdminLead(scope, leadId);
  }

  private async getAdminLeadForWriteByApplicationId(
    scope: AdminLeadScope,
    applicationId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getAdminLeadReadModelByApplicationId(applicationId);

      if (!model) {
        throw new Error('Lead not found');
      }

      return model;
    }

    const lead = this.repository.getLeadByApplicationId(applicationId);
    if (!lead) {
      throw new Error('Lead not found');
    }

    const application = this.repository.getApplicationById(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    return { lead, application };
  }

  private async persistAdminLeadUpdate(input: {
    lead: ApplicationLeadRecord;
    application: ApplicationRecord;
    followRecord?: ApplicationLeadRecord['followRecords'][number];
  }): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    if (this.writeRepository) {
      await this.writeRepository.updateAdminLead({
        lead: input.lead,
        followRecord: input.followRecord,
      });

      return {
        lead: input.lead,
        application: input.application,
      };
    }

    return {
      lead: this.repository.saveLead(input.lead),
      application: input.application,
    };
  }
}

function safeIdPart(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
}

function resolveOverrideInterviewStatus(targetStatus: string, interviewStatus: string | undefined): InterviewStatus | null {
  const status = (interviewStatus ?? targetStatus).trim();

  if (status === InterviewStatus.Passed || status === 'interview_passed') {
    return InterviewStatus.Passed;
  }

  if (status === InterviewStatus.NotPassed || status === 'interview_not_passed' || status === 'interview_failed') {
    return InterviewStatus.NotPassed;
  }

  if (Object.values(InterviewStatus).includes(status as InterviewStatus)) {
    return status as InterviewStatus;
  }

  return null;
}

function platformOverrideRemark(status: ApplicationStatus): string {
  const remarks: Partial<Record<ApplicationStatus, string>> = {
    [ApplicationStatus.Submitted]: '平台代录投递状态为已投递',
    [ApplicationStatus.Viewed]: '平台代录投递状态为企业已查看',
    [ApplicationStatus.Processing]: '平台代录投递状态为企业处理中',
    [ApplicationStatus.NotSuitable]: '平台代录投递状态为不合适',
    [ApplicationStatus.Cancelled]: '平台代录投递状态为已取消',
    [ApplicationStatus.InterviewInvited]: '平台代录面试邀约',
  };

  return remarks[status] ?? `平台代录投递状态为${status}`;
}

function isPlatformOverrideApplicationStatus(
  status: ApplicationStatus,
): status is
  | ApplicationStatus.Viewed
  | ApplicationStatus.NotSuitable
  | ApplicationStatus.Cancelled
  | ApplicationStatus.InterviewInvited {
  return (
    status === ApplicationStatus.Viewed
    || status === ApplicationStatus.NotSuitable
    || status === ApplicationStatus.Cancelled
    || status === ApplicationStatus.InterviewInvited
  );
}

function buildUnifiedFollowupInterviewUpdate(
  application: ApplicationRecord,
  input: {
    applicationStatus?: ApplicationStatus;
    interviewInfo?: {
      interviewTime?: string;
      interviewMethod?: EnterpriseInterviewMethod;
      interviewLink?: string;
      interviewLocation?: string;
      contactName?: string;
      contactMobile?: string;
      remark?: string;
    };
  },
  operatorId: string,
  note: string | undefined,
): { mode: 'create' | 'update'; record: ApplicationInterviewRecord } | undefined {
  const interviewTime = input.interviewInfo?.interviewTime?.trim();
  const shouldHandleInterview =
    input.applicationStatus === ApplicationStatus.InterviewInvited
    || (!input.applicationStatus && application.status === ApplicationStatus.InterviewInvited && Boolean(interviewTime));

  if (!shouldHandleInterview) {
    return undefined;
  }

  if (!interviewTime) {
    throw new Error('面试时间必填');
  }

  const latestInterview = application.latestInterview;
  const remark = input.interviewInfo?.remark?.trim() || note || '平台代录面试邀约';

  if (latestInterview?.status === InterviewStatus.PendingConfirmation) {
    const updatedAt = new Date().toISOString();
    return {
      mode: 'update',
      record: {
        ...latestInterview,
        interviewTime,
        interviewMethod: input.interviewInfo?.interviewMethod?.trim() || latestInterview.interviewMethod,
        interviewLink: input.interviewInfo?.interviewLink?.trim() || latestInterview.interviewLink,
        interviewLocation: input.interviewInfo?.interviewLocation?.trim() || latestInterview.interviewLocation,
        contactName: input.interviewInfo?.contactName?.trim() || latestInterview.contactName,
        contactMobile: input.interviewInfo?.contactMobile?.trim() || latestInterview.contactMobile,
        remark,
        updatedAt,
        statusHistory: [
          ...latestInterview.statusHistory,
          {
            historyId: createInterviewHistoryId(
              application.applicationId,
              InterviewStatus.PendingConfirmation,
              updatedAt,
              latestInterview.statusHistory.length + 1,
            ),
            fromStatus: latestInterview.status,
            toStatus: InterviewStatus.PendingConfirmation,
            sourceType: 'platform',
            operatorId,
            remark: '平台更新面试邀约信息',
            createdAt: updatedAt,
          },
        ],
      },
    };
  }

  return {
    mode: 'create',
    record: buildPlatformPendingConfirmationInterview({
      applicationId: application.applicationId,
      now: new Date().toISOString(),
      operatorId,
      sequence: 1,
      interviewTime,
      interviewMethod: input.interviewInfo?.interviewMethod,
      interviewLink: input.interviewInfo?.interviewLink?.trim(),
      interviewLocation: input.interviewInfo?.interviewLocation?.trim(),
      contactName: input.interviewInfo?.contactName?.trim(),
      contactMobile: input.interviewInfo?.contactMobile?.trim(),
      remark,
    }),
  };
}

function createInterviewHistoryId(
  applicationId: string,
  status: InterviewStatus,
  createdAt: string,
  sequence: number,
) {
  return `interview-history-${safeIdPart(applicationId)}-${status}-${Date.parse(createdAt)}-${sequence}`;
}

function buildPlatformPendingConfirmationInterview(input: {
  applicationId: string;
  now: string;
  operatorId: string;
  sequence: number;
  interviewTime: string;
  interviewMethod?: EnterpriseInterviewMethod;
  interviewLink?: string;
  interviewLocation?: string;
  contactName?: string;
  contactMobile?: string;
  remark: string;
}): ApplicationInterviewRecord {
  return {
    interviewId: `interview-${safeIdPart(input.applicationId)}-${Date.parse(input.now)}-${input.sequence}`,
    applicationId: input.applicationId,
    status: InterviewStatus.PendingConfirmation,
    interviewTime: input.interviewTime,
    interviewMethod: input.interviewMethod,
    interviewLink: input.interviewLink,
    interviewLocation: input.interviewLocation,
    contactName: input.contactName,
    contactMobile: input.contactMobile,
    remark: input.remark,
    statusHistory: [
      {
        historyId: createInterviewHistoryId(input.applicationId, InterviewStatus.PendingConfirmation, input.now, 1),
        toStatus: InterviewStatus.PendingConfirmation,
        sourceType: 'platform',
        operatorId: input.operatorId,
        remark: input.remark,
        createdAt: input.now,
      },
    ],
    createdAt: input.now,
    updatedAt: input.now,
  };
}

function normalizePage(value: number | string | undefined): number {
  const page = Number(value ?? 1);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function normalizePageSize(value: number | string | undefined): number {
  const pageSize = Number(value ?? 20);
  return Number.isFinite(pageSize) && pageSize > 0 ? Math.min(100, Math.floor(pageSize)) : 20;
}

function pageItems<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

function isLeadInAdminScope(lead: ApplicationLeadRecord, scope: AdminLeadScope): boolean {
  return !scope.isServiceStaff || lead.assignedStaffId === scope.accountId;
}

function matchesAdminLeadQuery(
  lead: ApplicationLeadRecord,
  application: ApplicationRecord | undefined,
  query: AdminLeadQuery,
  now: Date,
): boolean {
  const status = normalizeKeyword(query.status);

  return matchesAdminLeadBaseQuery(lead, application, query, now) &&
    (matchesExact(status, lead.leadStatus) || matchesExact(status, lead.applicationStatus));
}

function matchesAdminLeadBaseQuery(
  lead: ApplicationLeadRecord,
  application: ApplicationRecord | undefined,
  query: AdminLeadQuery,
  now: Date,
): boolean {
  const resume = application?.resumeSnapshot;
  const keyword = normalizeKeyword(query.keyword);
  const candidateNameOrMobile = normalizeKeyword(query.candidateNameOrMobile);
  const companyName = normalizeKeyword(query.companyName);
  const jobTitle = normalizeKeyword(query.jobTitle);
  const city = normalizeKeyword(query.city);

  return (
    matchesAny(keyword, [
      lead.candidateName,
      resume?.basicInfo.mobile,
      lead.companyName,
      lead.jobTitle,
      ...(resume?.jobExpectations.flatMap((expectation) => [expectation.title, ...expectation.cities]) ?? []),
    ]) &&
    matchesAny(candidateNameOrMobile, [lead.candidateName, resume?.basicInfo.mobile, lead.candidateMobileMasked]) &&
    matchesAny(companyName, [lead.companyName]) &&
    matchesAny(jobTitle, [lead.jobTitle]) &&
    matchesAdminLeadSlaStatus(lead, query.slaStatus, now) &&
    matchesAny(city, resume?.jobExpectations.flatMap((expectation) => expectation.cities) ?? []) &&
    matchesDateRange(application?.submittedAt, query.submittedFrom, query.submittedTo)
  );
}

function matchesAdminLeadSlaStatus(
  lead: ApplicationLeadRecord,
  slaStatus: AdminLeadQuery['slaStatus'],
  now: Date,
): boolean {
  if (slaStatus !== 'overdue') {
    return true;
  }

  const statusStartedAt = Date.parse(lead.statusStartedAt);
  const isPendingResumeMatching = lead.applicationStatus === ApplicationStatus.Submitted ||
    lead.applicationStatus === ApplicationStatus.Viewed;

  return isPendingResumeMatching && Number.isFinite(statusStartedAt) && now.getTime() - statusStartedAt > 48 * 60 * 60 * 1000;
}

function withoutStatus(query: AdminLeadQuery): AdminLeadQuery {
  const baseQuery = { ...query };
  delete baseQuery.status;
  return baseQuery;
}

function countAdminLeadStatuses(leads: ApplicationLeadRecord[]): AdminApplicationLeadStatusCountsDto {
  return {
    total: leads.length,
    pending_assignment: leads.filter((lead) => lead.leadStatus === DeliveryLeadStatus.PendingAssignment).length,
    pending_follow: leads.filter((lead) => lead.leadStatus === DeliveryLeadStatus.PendingFollow).length,
    following: leads.filter((lead) => lead.leadStatus === DeliveryLeadStatus.Following).length,
    completed: leads.filter((lead) => lead.leadStatus === DeliveryLeadStatus.Completed).length,
  };
}

function normalizeKeyword(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? '';
}

function matchesAny(keyword: string, values: Array<string | undefined>): boolean {
  return !keyword || values.some((value) => value?.toLowerCase().includes(keyword));
}

function matchesExact(keyword: string, value: string | undefined): boolean {
  return !keyword || value === keyword;
}

function matchesDateRange(value: string | undefined, from: string | undefined, to: string | undefined): boolean {
  if (!value) {
    return false;
  }

  return (!from || value >= from) && (!to || value <= to);
}
