import {
  AdminInterviewQueryDto,
  canReinviteFromInterviewStatus,
  canTransitionInterviewStatus,
  EnterpriseInterviewQueryDto,
  EnterpriseInterviewStatusCountsDto,
  InterviewStatus,
  type InterviewReadStatusGroup,
  InviteEnterpriseApplicationInterviewRequestDto,
  MiniappInterviewQueryDto,
  TransitionInterviewRequestDto,
} from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../common/dto/pagination.dto';
import {
  ApplicationInterviewRecord,
  ApplicationRecord,
  CandidateScope,
  EnterpriseApplicationScope,
  InterviewReadFilter,
  InterviewReadModel,
  ResumeLeadRepositoryPort,
} from './resume-lead.contracts';
import { ResumeLeadPrismaReadRepositoryPort } from './resume-lead.prisma-read-repository';
import {
  ResumeLeadApplicationDomainService,
  validateEnterpriseInterviewInviteInput,
} from './resume-lead.application-domain-service';
import { ResumeLeadPrismaWriteRepositoryPort } from './resume-lead.prisma-write-repository';

export type EnterpriseInterviewQuery = EnterpriseInterviewQueryDto;
export type MiniappInterviewQuery = MiniappInterviewQueryDto;
export type AdminInterviewQuery = AdminInterviewQueryDto;

const EXCEPTION_INTERVIEW_STATUSES: readonly InterviewStatus[] = [
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
];

export class ResumeLeadInterviewDomainService {
  constructor(
    private readonly repository: ResumeLeadRepositoryPort,
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null,
    private readonly writeRepository: ResumeLeadPrismaWriteRepositoryPort | null,
    private readonly applicationService: ResumeLeadApplicationDomainService,
  ) {}

  async transitionInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
    input: TransitionInterviewRequestDto,
  ): Promise<ApplicationInterviewRecord> {
    const operatorId = this.requireEnterpriseOperator(scope);
    const interview = await this.getEnterpriseInterviewForWrite(scope, interviewId);

    const nextStatus = normalizeEnterpriseInterviewStatus(input.status);

    if (!canTransitionInterviewStatus(interview.status, nextStatus)) {
      throw new Error('Interview transition is not available');
    }

    return this.saveInterviewTransition(interview, nextStatus, {
      sourceType: 'enterprise',
      operatorId,
      remark: input.remark,
    });
  }

  async transitionCandidateInterview(
    scope: CandidateScope,
    interviewId: string,
    input: TransitionInterviewRequestDto,
  ): Promise<ApplicationInterviewRecord> {
    const userId = this.requireUserScope(scope);
    const interview = await this.getCandidateInterviewForWrite(userId, interviewId);

    const nextStatus = normalizeCandidateInterviewStatus(input.status);

    if (!canTransitionInterviewStatus(interview.status, nextStatus)) {
      throw new Error('Interview transition is not available');
    }

    return this.saveInterviewTransition(interview, nextStatus, {
      sourceType: 'candidate',
      operatorId: userId,
      remark: input.remark,
    });
  }

  async reinviteEnterpriseApplicationInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
    input: InviteEnterpriseApplicationInterviewRequestDto,
  ): Promise<{ previousInterview: ApplicationInterviewRecord; interview: ApplicationInterviewRecord }> {
    const operatorId = this.requireEnterpriseOperator(scope);
    validateEnterpriseInterviewInviteInput(input);
    const previous = await this.getEnterpriseInterviewDetailForWrite(scope, interviewId);
    const previousInterview = previous.interview;

    if (!canReinviteFromInterviewStatus(previousInterview.status)) {
      throw new Error('Interview reinvite is not available');
    }

    const application = previous.application;
    const now = new Date().toISOString();
    const interviewSequence = await this.getInterviewSequenceForReinvite(application.companyId, application.applicationId);
    const updatedApplication = this.applicationService.buildInterviewInvitedApplication(application, operatorId, input.remark);
    const interview: ApplicationInterviewRecord = {
      interviewId: createInterviewId(application.applicationId, now, interviewSequence),
      applicationId: application.applicationId,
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
          historyId: createInterviewHistoryId(application.applicationId, InterviewStatus.PendingConfirmation, now, 1),
          toStatus: InterviewStatus.PendingConfirmation,
          sourceType: 'enterprise',
          operatorId,
          remark: input.remark ?? '企业再次发起面试邀约',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    if (this.writeRepository) {
      const persisted = await this.writeRepository.inviteEnterpriseApplicationInterview({
        application: updatedApplication,
        interview,
      });

      return {
        previousInterview,
        interview: persisted.interview,
      };
    }

    this.repository.saveInterview(interview);

    return {
      previousInterview,
      interview,
    };
  }

  listEnterpriseInterviews(scope: EnterpriseApplicationScope, query: EnterpriseInterviewQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const filter = toInterviewReadFilter(query);
    const base = this.repository
      .listEnterpriseInterviewReadModels(companyId, {
        ...filter,
        status: undefined,
        statusGroup: undefined,
      });
    const all = applyInterviewStatusFilter(base, filter);

    return {
      items: pageItems(all, page, pageSize),
      pagination: toPageMeta(page, pageSize, all.length),
      statusCounts: toInterviewStatusCounts(base.reduce<Record<string, number>>((counts, item) => {
        counts[item.interview.status] = (counts[item.interview.status] ?? 0) + 1;
        return counts;
      }, {})),
    };
  }

  async listEnterpriseInterviewsRead(scope: EnterpriseApplicationScope, query: EnterpriseInterviewQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);

    if (this.readRepository) {
      const result = await this.readRepository.listEnterpriseInterviewReadPage(
        companyId,
        toInterviewReadFilter(query),
        { page, pageSize },
      );

      return {
        items: result.items,
        pagination: toPageMeta(page, pageSize, result.total),
        statusCounts: toInterviewStatusCounts(result.statusCounts),
      };
    }

    return this.listEnterpriseInterviews(scope, query);
  }

  getEnterpriseInterviewDetail(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): { interview: ApplicationInterviewRecord; application: ApplicationRecord } {
    const companyId = this.requireEnterpriseScope(scope);
    const model = this.repository.getEnterpriseInterviewReadModel(companyId, interviewId);

    if (!model) {
      throw new Error('Interview not found');
    }

    return model;
  }

  async getEnterpriseInterviewDetailRead(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    const companyId = this.requireEnterpriseScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getEnterpriseInterviewReadModel(companyId, interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model;
    }

    return this.getEnterpriseInterviewDetail(scope, interviewId);
  }

  listCandidateInterviews(scope: CandidateScope, query: MiniappInterviewQuery) {
    const userId = this.requireUserScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const all = this.repository.listCandidateInterviewReadModels(userId, toInterviewReadFilter(query));

    return {
      items: pageItems(all, page, pageSize),
      pagination: toPageMeta(page, pageSize, all.length),
    };
  }

  async listCandidateInterviewsRead(scope: CandidateScope, query: MiniappInterviewQuery) {
    const userId = this.requireUserScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);

    if (this.readRepository) {
      const all = await this.readRepository.listCandidateInterviewReadModels(userId, toInterviewReadFilter(query));

      return {
        items: pageItems(all, page, pageSize),
        pagination: toPageMeta(page, pageSize, all.length),
      };
    }

    return this.listCandidateInterviews(scope, query);
  }

  listAdminInterviews(query: AdminInterviewQuery) {
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const all = this.repository
      .listInterviews()
      .map((interview) => {
        const application = this.repository.getApplicationById(interview.applicationId);
        return application ? { interview, application } : null;
      })
      .filter((model): model is { interview: ApplicationInterviewRecord; application: ApplicationRecord } => Boolean(model))
      .filter((model) => matchesAdminInterviewQuery(model.interview, model.application, query));

    return {
      items: pageItems(all, page, pageSize),
      pagination: toPageMeta(page, pageSize, all.length),
    };
  }

  async listAdminInterviewsRead(query: AdminInterviewQuery) {
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);

    if (this.readRepository) {
      const all = await this.readRepository.listAdminInterviewReadModels(toInterviewReadFilter(query));

      return {
        items: pageItems(all, page, pageSize),
        pagination: toPageMeta(page, pageSize, all.length),
      };
    }

    return this.listAdminInterviews(query);
  }

  getAdminInterviewDetail(interviewId: string): { interview: ApplicationInterviewRecord; application: ApplicationRecord } {
    const interview = this.repository.getInterviewById(interviewId);
    if (!interview) {
      throw new Error('Interview not found');
    }
    const application = this.repository.getApplicationById(interview.applicationId);
    if (!application) {
      throw new Error('Application not found');
    }
    return { interview, application };
  }

  async getAdminInterviewDetailRead(interviewId: string): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    if (this.readRepository) {
      const model = await this.readRepository.getAdminInterviewReadModel(interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model;
    }

    return this.getAdminInterviewDetail(interviewId);
  }

  async followAdminInterview(
    scope: { accountId: string | undefined },
    interviewId: string,
    input: { note: string | undefined },
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    const operatorId = requireAdminScope(scope);
    const note = requireFollowNote(input.note);
    const { interview, application } = await this.getAdminInterviewDetailRead(interviewId);
    const now = new Date().toISOString();
    const updated = {
      ...interview,
      remark: note,
      updatedAt: now,
      followRecords: [
        ...(interview.followRecords ?? []),
        {
          followId: `interview-follow-${safeIdPart(interview.interviewId)}-${Date.parse(now)}`,
          note,
          operatorId,
          createdAt: now,
        },
      ],
    };

    return {
      interview: this.repository.saveInterview(updated),
      application,
    };
  }

  async transitionAdminInterview(
    scope: { accountId: string | undefined },
    interviewId: string,
    input: TransitionInterviewRequestDto,
  ): Promise<ApplicationInterviewRecord> {
    const operatorId = requireAdminScope(scope);
    const interview = (await this.getAdminInterviewDetailRead(interviewId)).interview;
    const nextStatus = normalizeAdminInterviewStatus(input.status);
    if (!canTransitionInterviewStatus(interview.status, nextStatus)) {
      throw new Error('平台不可变更到目标面试状态');
    }
    return this.saveInterviewTransition(interview, nextStatus, {
      sourceType: 'platform',
      operatorId,
      remark: input.remark,
    });
  }

  getCandidateInterviewDetail(
    scope: CandidateScope,
    interviewId: string,
  ): { interview: ApplicationInterviewRecord; application: ApplicationRecord } {
    const userId = this.requireUserScope(scope);
    const model = this.repository.getCandidateInterviewReadModel(userId, interviewId);

    if (!model) {
      throw new Error('Interview not found');
    }

    return model;
  }

  async getCandidateInterviewDetailRead(
    scope: CandidateScope,
    interviewId: string,
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    const userId = this.requireUserScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getCandidateInterviewReadModel(userId, interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model;
    }

    return this.getCandidateInterviewDetail(scope, interviewId);
  }

  async hasInterviewRead(interviewId: string): Promise<boolean> {
    if (this.readRepository) {
      return (await this.readRepository.getAdminInterviewReadModel(interviewId)) !== null;
    }

    return this.repository.getInterviewById(interviewId) !== null;
  }

  private requireUserScope(scope: CandidateScope): string {
    const userId = scope.userId?.trim();

    if (!userId) {
      throw new Error('Candidate scope is required');
    }

    return userId;
  }

  private requireEnterpriseScope(scope: EnterpriseApplicationScope): string {
    const companyId = scope.companyId?.trim();
    const accountId = scope.accountId?.trim();

    if (!companyId || !accountId) {
      throw new Error('Enterprise scope is required');
    }

    return companyId;
  }

  private requireEnterpriseOperator(scope: EnterpriseApplicationScope): string {
    this.requireEnterpriseScope(scope);

    return scope.accountId?.trim() as string;
  }

  private getEnterpriseInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): ApplicationInterviewRecord {
    const companyId = this.requireEnterpriseScope(scope);
    const interview = this.repository.getInterviewById(interviewId);

    if (!interview) {
      throw new Error('Interview not found');
    }

    const application = this.repository.getApplicationById(interview.applicationId);
    if (!application || application.companyId !== companyId) {
      throw new Error('Interview not found');
    }

    return interview;
  }

  private async getEnterpriseInterviewForWrite(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): Promise<ApplicationInterviewRecord> {
    const companyId = this.requireEnterpriseScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getEnterpriseInterviewReadModel(companyId, interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model.interview;
    }

    return this.getEnterpriseInterview(scope, interviewId);
  }

  private async getEnterpriseInterviewDetailForWrite(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    const companyId = this.requireEnterpriseScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getEnterpriseInterviewReadModel(companyId, interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model;
    }

    return this.getEnterpriseInterviewDetail(scope, interviewId);
  }

  private async getInterviewSequenceForReinvite(companyId: string, applicationId: string): Promise<number> {
    if (this.readRepository) {
      const models = await this.readRepository.listEnterpriseInterviewReadModels(companyId, {});

      return models.filter((model) => model.interview.applicationId === applicationId).length + 1;
    }

    return this.repository.listInterviewsByApplicationId(applicationId).length + 1;
  }

  private getCandidateInterview(userId: string, interviewId: string): ApplicationInterviewRecord {
    const interview = this.repository.getInterviewById(interviewId);

    if (!interview) {
      throw new Error('Interview not found');
    }

    const application = this.repository.getApplicationById(interview.applicationId);
    if (!application || application.userId !== userId) {
      throw new Error('Interview not found');
    }

    return interview;
  }

  private async getCandidateInterviewForWrite(
    userId: string,
    interviewId: string,
  ): Promise<ApplicationInterviewRecord> {
    if (this.readRepository) {
      const model = await this.readRepository.getCandidateInterviewReadModel(userId, interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model.interview;
    }

    return this.getCandidateInterview(userId, interviewId);
  }

  private saveInterviewTransition(
    interview: ApplicationInterviewRecord,
    status: InterviewStatus,
    input: {
      sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
      operatorId?: string;
      remark?: string;
    },
  ): Promise<ApplicationInterviewRecord> {
    const now = new Date().toISOString();
    const updated = {
      ...interview,
      status,
      updatedAt: now,
      statusHistory: [
        ...interview.statusHistory,
        {
          historyId: createInterviewHistoryId(interview.applicationId, status, now, interview.statusHistory.length + 1),
          fromStatus: interview.status,
          toStatus: status,
          sourceType: input.sourceType,
          operatorId: input.operatorId,
          remark: input.remark,
          createdAt: now,
        },
      ],
    };

    if (this.writeRepository) {
      return this.writeRepository.updateInterviewStatus({ interview: updated });
    }

    return Promise.resolve(this.repository.saveInterview(updated));
  }
}

function createInterviewId(applicationId: string, createdAt: string, sequence: number): string {
  return `interview-${safeIdPart(applicationId)}-${Date.parse(createdAt)}-${sequence}`;
}

function createInterviewHistoryId(
  applicationId: string,
  status: InterviewStatus,
  createdAt: string,
  sequence: number,
): string {
  return `interview-history-${safeIdPart(applicationId)}-${status}-${Date.parse(createdAt)}-${sequence}`;
}

function safeIdPart(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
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

function parseInterviewStatusQuery(status: string | undefined): InterviewStatus | undefined {
  const normalized = normalizeKeyword(status);

  if (!normalized) {
    return undefined;
  }

  if (Object.values(InterviewStatus).includes(normalized as InterviewStatus)) {
    return normalized as InterviewStatus;
  }

  throw new Error('Invalid interview status');
}

function parseInterviewStatusGroupQuery(statusGroup: string | undefined): InterviewReadStatusGroup | undefined {
  const normalized = normalizeKeyword(statusGroup);

  if (!normalized) {
    return undefined;
  }

  if (normalized === 'exception') {
    return 'exception';
  }

  throw new Error('Invalid interview status group');
}

function toInterviewReadFilter(
  query: (EnterpriseInterviewQuery | MiniappInterviewQuery) & {
    method?: string;
    statusGroup?: string;
  },
): InterviewReadFilter {
  const status = parseInterviewStatusQuery(query.status);
  const statusGroup = parseInterviewStatusGroupQuery(query.statusGroup);

  if (status && statusGroup) {
    throw new Error('Interview status and statusGroup cannot be combined');
  }

  return {
    status,
    statusGroup,
    keyword: normalizeKeyword(query.keyword),
    method: normalizeKeyword(query.method),
    startDate: query.startDate,
    endDate: query.endDate,
  };
}

function normalizeKeyword(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? '';
}

function applyInterviewStatusFilter(items: InterviewReadModel[], filter: InterviewReadFilter) {
  if (filter.status) {
    return items.filter((model) => model.interview.status === filter.status);
  }

  if (filter.statusGroup === 'exception') {
    return items.filter((model) => isExceptionInterviewStatus(model.interview.status));
  }

  return items;
}

function isExceptionInterviewStatus(status: InterviewStatus) {
  return EXCEPTION_INTERVIEW_STATUSES.includes(status);
}

function toInterviewStatusCounts(input: Record<string, number> = {}): EnterpriseInterviewStatusCountsDto {
  return {
    all: Object.values(input).reduce((total, count) => total + count, 0),
    pending_confirmation: input[InterviewStatus.PendingConfirmation] ?? 0,
    pending_interview: input[InterviewStatus.PendingInterview] ?? 0,
    passed: input[InterviewStatus.Passed] ?? 0,
    not_passed: input[InterviewStatus.NotPassed] ?? 0,
    exception: EXCEPTION_INTERVIEW_STATUSES.reduce(
      (total, status) => total + (input[status] ?? 0),
      0,
    ),
  };
}

function matchesAdminInterviewQuery(
  interview: ApplicationInterviewRecord,
  application: ApplicationRecord,
  query: AdminInterviewQuery,
): boolean {
  const status = parseInterviewStatusQuery(query.status);
  if (status && interview.status !== status) {
    return false;
  }

  const keyword = normalizeKeyword(query.keyword);
  if (!keyword) {
    return true;
  }

  const haystack = [
    application.companyName,
    application.jobTitle,
    application.resumeSnapshot.basicInfo.name,
    interview.interviewMethod,
    interview.interviewLink,
    interview.interviewLocation,
    interview.remark,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(keyword);
}

function requireAdminScope(scope: { accountId: string | undefined }): string {
  const accountId = scope.accountId?.trim();
  if (!accountId) {
    throw new Error('Admin scope is required');
  }
  return accountId;
}

function requireFollowNote(note: string | undefined): string {
  const normalized = note?.trim();
  if (!normalized) {
    throw new Error('Follow-up note is required');
  }
  return normalized;
}

function normalizeCandidateInterviewStatus(status: InterviewStatus): InterviewStatus {
  return status === InterviewStatus.Accepted ? InterviewStatus.PendingInterview : status;
}

function normalizeEnterpriseInterviewStatus(status: InterviewStatus): InterviewStatus {
  if (status === InterviewStatus.Completed) {
    throw new Error('Interview transition is not available');
  }

  return status;
}

function normalizeAdminInterviewStatus(
  status: InterviewStatus,
):
  | InterviewStatus.PendingInterview
  | InterviewStatus.Rejected
  | InterviewStatus.Cancelled
  | InterviewStatus.Expired
  | InterviewStatus.Passed
  | InterviewStatus.NotPassed {
  if (
    status === InterviewStatus.PendingInterview ||
    status === InterviewStatus.Rejected ||
    status === InterviewStatus.Cancelled ||
    status === InterviewStatus.Expired ||
    status === InterviewStatus.Passed ||
    status === InterviewStatus.NotPassed
  ) {
    return status;
  }

  throw new Error('平台不可变更到目标面试状态');
}
