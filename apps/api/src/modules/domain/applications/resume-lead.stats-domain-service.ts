import { PlatformRoleCode } from '@nuanyi/shared-kernel';
import {
  AdminLeadScope,
  ApplicationLeadRecord,
  EnterpriseApplicationScope,
  ResumeLeadRepositoryPort,
} from './resume-lead.contracts';
import { ResumeLeadPrismaReadRepositoryPort } from './resume-lead.prisma-read-repository';

export class ResumeLeadStatsDomainService {
  constructor(
    private readonly repository: ResumeLeadRepositoryPort,
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null,
  ) {}

  async countAdminLeadStatuses(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) return this.readRepository.countAdminLeadStatuses();
    return countBy(this.repository.listLeads().filter((lead) => isLeadInAdminScope(lead, scope)), (lead) => lead.leadStatus);
  }

  async countAdminInterviewStatuses(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) return this.readRepository.countAdminInterviewStatuses();
    return countBy(this.repository.listInterviews(), (interview) => interview.status);
  }

  async countEnterpriseApplicationStatuses(scope: EnterpriseApplicationScope): Promise<Record<string, number>> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterpriseApplicationStatuses(companyId);
    return countBy(this.repository.listApplications().filter((application) => application.companyId === companyId), (application) => application.status);
  }

  async countEnterpriseInterviewStatuses(scope: EnterpriseApplicationScope): Promise<Record<string, number>> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterpriseInterviewStatuses(companyId);
    return countBy(
      this.repository.listInterviews().filter((interview) => this.repository.getApplicationById(interview.applicationId)?.companyId === companyId),
      (interview) => interview.status,
    );
  }

  async countEnterpriseInterviewsToday(
    scope: EnterpriseApplicationScope,
    start: Date,
    end: Date,
  ): Promise<number> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterpriseInterviewsToday(companyId, start, end);
    return this.repository.listInterviews().filter((interview) => {
      const application = this.repository.getApplicationById(interview.applicationId);
      const time = interview.interviewTime ? new Date(interview.interviewTime) : null;
      return application?.companyId === companyId && time !== null && time >= start && time < end;
    }).length;
  }

  async countEnterprisePlatformOverrides(scope: EnterpriseApplicationScope): Promise<number> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterprisePlatformOverrides(companyId);
    return this.repository.listApplications().filter(
      (application) => application.companyId === companyId && (
        application.statusSource === 'platform' || application.statusHistory.some((history) => history.sourceType === 'platform')
      ),
    ).length;
  }

  async countAdminLeadsByCompany(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) return this.readRepository.countAdminLeadsByCompany();
    return countBy(this.repository.listLeads().filter((lead) => isLeadInAdminScope(lead, scope)), (lead) => lead.companyId);
  }

  async countAdminLeadsByJob(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) return this.readRepository.countAdminLeadsByJob();
    return countBy(this.repository.listLeads().filter((lead) => isLeadInAdminScope(lead, scope)), (lead) => lead.jobId);
  }

  private requireEnterpriseScope(scope: EnterpriseApplicationScope): string {
    const companyId = scope.companyId?.trim();
    const accountId = scope.accountId?.trim();

    if (!companyId || !accountId) {
      throw new Error('Enterprise scope is required');
    }

    return companyId;
  }

  private requireAdminScope(scope: AdminLeadScope): string {
    const accountId = scope.accountId?.trim();

    if (!accountId) {
      throw new Error('Admin scope is required');
    }

    return accountId;
  }
}

function countBy<T>(items: T[], key: (item: T) => string): Record<string, number> {
  return items.reduce<Record<string, number>>((counts, item) => {
    const value = key(item);
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});
}

function isLeadInAdminScope(lead: ApplicationLeadRecord, scope: AdminLeadScope): boolean {
  return scope.roleCode !== PlatformRoleCode.ServiceStaff || lead.assignedStaffId === scope.accountId;
}
