import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import {
  EnterpriseApplicationQuery,
  ResumeLeadDomainService,
} from '../../../domain/applications/resume-lead.domain-service';
import type { ApplicationInterviewRecord, ResumeLeadApplicationPort } from '../../../domain/applications/resume-lead.contracts';
import { RESUME_LEAD_PRISMA_READ_REPOSITORY, ResumeLeadPrismaReadRepositoryPort } from '../../../domain/applications/resume-lead.prisma-read-repository';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import {
  toEnterpriseApplicationActionResult,
  toEnterpriseApplicationDetail,
  toEnterpriseApplicationListItem,
} from '../../resume-lead.mapper';
import {
  CancelEnterpriseApplicationRequestDto,
  EnterpriseApplicationActionResultDto,
  EnterpriseApplicationDetailDto,
  EnterpriseApplicationListItemDto,
  InviteEnterpriseApplicationInterviewRequestDto,
  MarkEnterpriseApplicationViewedRequestDto,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
} from './application.dto';

@Injectable()
export class EnterpriseApplicationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadApplicationPort,
    @Inject(RESUME_LEAD_PRISMA_READ_REPOSITORY)
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null = null,
    @Inject(MaterialAccessService)
    private readonly materialAccessService?: MaterialAccessService,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService = new EnterpriseSessionService(),
    @Inject(StationMessageService)
    private readonly stationMessageService?: StationMessageService,
  ) {}

  list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseApplicationQuery,
  ): Promise<PageResponseDto<EnterpriseApplicationListItemDto>> {
    return this.listRead(scope, query);
  }

  listForRequestContext(requestContext: RequestContext, query: EnterpriseApplicationQuery) {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    return this.list({ companyId: session.companyId, accountId: session.accountId ?? undefined }, query);
  }

  async listRead(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseApplicationQuery,
  ): Promise<PageResponseDto<EnterpriseApplicationListItemDto>> {
    const page = await this.domainService.listEnterpriseApplicationsRead(scope, query);
    const latestInterviews = await this.getLatestInterviewsByApplicationId(scope);

    return {
      items: page.items.map((application) => toEnterpriseApplicationListItem(this.attachLatestInterview(application, latestInterviews))),
      pagination: page.pagination,
    };
  }

  getDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
  ): Promise<EnterpriseApplicationDetailDto> {
    return this.getDetailRead(scope, applicationId);
  }

  getDetailForRequestContext(requestContext: RequestContext, applicationId: string) {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    return this.getDetail({ companyId: session.companyId, accountId: session.accountId ?? undefined }, applicationId);
  }

  async getDetailRead(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
  ): Promise<EnterpriseApplicationDetailDto> {
    try {
      return toEnterpriseApplicationDetail(
        this.attachLatestInterviewForDetail(scope, await this.domainService.getEnterpriseApplicationRead(scope, applicationId)),
      );
    } catch (error) {
      return await mapEnterpriseApplicationActionError(this.domainService, applicationId, error);
    }
  }

  markSuitable(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationSuitableRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    return this.markSuitableWrite(scope, applicationId, body);
  }

  async markSuitableWrite(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationSuitableRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    try {
      return toEnterpriseApplicationActionResult(
        await this.domainService.markEnterpriseApplicationSuitable(scope, applicationId, body ?? {}, ({ application }) => {
          this.pushApplicationStatusMessage(application, '投递状态更新', '企业认为您的简历与岗位较匹配，可能会继续邀约面试。');
        }),
      );
    } catch (error) {
      return await mapEnterpriseApplicationActionError(this.domainService, applicationId, error);
    }
  }

  markNotSuitable(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationNotSuitableRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    return this.markNotSuitableWrite(scope, applicationId, body);
  }

  async markNotSuitableWrite(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationNotSuitableRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    try {
      return toEnterpriseApplicationActionResult(
        await this.domainService.markEnterpriseApplicationNotSuitable(scope, applicationId, body ?? {}, ({ application }) => {
          this.pushApplicationStatusMessage(application, '投递状态更新', '企业已反馈本次投递暂不匹配。');
        }),
      );
    } catch (error) {
      return await mapEnterpriseApplicationActionError(this.domainService, applicationId, error);
    }
  }

  inviteInterview(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: InviteEnterpriseApplicationInterviewRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    return this.inviteInterviewWrite(scope, applicationId, body);
  }

  async inviteInterviewWrite(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: InviteEnterpriseApplicationInterviewRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    try {
      const { application, interview } = await this.domainService.inviteEnterpriseApplicationInterview(
        scope,
        applicationId,
        body ?? {},
        ({ application }) => {
          this.pushApplicationStatusMessage(application, '面试邀请', '企业已向您发起面试邀约，请在面试记录中查看。', 'interview');
        },
      );

      return toEnterpriseApplicationActionResult(application, interview);
    } catch (error) {
      return await mapEnterpriseApplicationActionError(this.domainService, applicationId, error);
    }
  }

  markViewed(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationViewedRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    return this.markViewedWrite(scope, applicationId, body);
  }

  async markViewedWrite(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: MarkEnterpriseApplicationViewedRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    try {
      return toEnterpriseApplicationActionResult(
        await this.domainService.markEnterpriseApplicationViewed(scope, applicationId, body ?? {}, ({ application }) => {
          this.pushApplicationStatusMessage(application, '企业已查看您的简历', `${application.companyName} 已查看您投递的 ${application.jobTitle}。`);
        }),
      );
    } catch (error) {
      return await mapEnterpriseApplicationActionError(this.domainService, applicationId, error);
    }
  }

  cancel(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: CancelEnterpriseApplicationRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    return this.cancelWrite(scope, applicationId, body);
  }

  async cancelWrite(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
    body: CancelEnterpriseApplicationRequestDto | undefined,
  ): Promise<EnterpriseApplicationActionResultDto> {
    try {
      return toEnterpriseApplicationActionResult(
        await this.domainService.cancelEnterpriseApplication(scope, applicationId, body ?? {}, ({ application }) => {
          this.pushApplicationStatusMessage(application, '投递状态更新', '企业已取消本次投递处理。');
        }),
      );
    } catch (error) {
      return await mapEnterpriseApplicationActionError(this.domainService, applicationId, error);
    }
  }

  async getResumeAttachmentDownloadUrl(
    scope: { companyId: string | undefined; accountId: string | undefined },
    attachmentId: string,
  ): Promise<{ attachmentId: string; downloadUrl: string }> {
    const companyId = scope.companyId?.trim();
    if (!companyId) {
      throw new BadRequestException('企业登录状态必填');
    }
    const normalizedAttachmentId = attachmentId.trim();
    if (!normalizedAttachmentId) {
      throw new BadRequestException('简历附件不存在');
    }
    const attachment = await this.readRepository?.getEnterpriseResumeAttachment(companyId, normalizedAttachmentId);
    if (!attachment) {
      throw new NotFoundException('简历附件不存在');
    }
    if (!this.materialAccessService) {
      throw new BadRequestException('材料访问服务尚未配置');
    }
    return {
      attachmentId: attachment.attachmentId,
      downloadUrl: `/api/v1/materials/${encodeURIComponent(attachment.attachmentId)}/enterprise`,
    };
  }

  getResumeAttachmentDownloadUrlForRequestContext(requestContext: RequestContext, attachmentId: string) {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    return this.getResumeAttachmentDownloadUrl({ companyId: session.companyId, accountId: session.accountId ?? undefined }, attachmentId);
  }

  private async getLatestInterviewsByApplicationId(
    scope: { companyId: string | undefined; accountId: string | undefined },
  ): Promise<Map<string, ApplicationInterviewRecord>> {
    const interviews = await this.domainService.listEnterpriseInterviewsRead(scope, {});
    const latestInterviews = new Map<string, ApplicationInterviewRecord>();

    for (const item of interviews.items) {
      if (!latestInterviews.has(item.application.applicationId)) {
        latestInterviews.set(item.application.applicationId, item.interview);
      }
    }

    return latestInterviews;
  }

  private attachLatestInterview(
    application: any,
    latestInterviews: ReadonlyMap<string, ApplicationInterviewRecord>,
  ) {
    const latestInterview = latestInterviews.get(application.applicationId);

    return latestInterview ? { ...application, latestInterview } : application;
  }

  private attachLatestInterviewForDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    application: any,
  ) {
    const latestInterview = this.domainService
      .listEnterpriseInterviews(scope, {})
      .items
      .find((item) => item.application.applicationId === application.applicationId)?.interview;

    return latestInterview ? { ...application, latestInterview } : application;
  }

  private pushApplicationStatusMessage(
    application: { userId: string; applicationId: string; companyName: string; jobTitle: string },
    title: string,
    summary: string,
    type: 'delivery_progress' | 'interview' = 'delivery_progress',
  ) {
    return this.stationMessageService?.push({
      userId: application.userId,
      type,
      title,
      summary,
      relatedType: 'application',
      relatedId: application.applicationId,
    });
  }
}

async function mapEnterpriseApplicationActionError(
  domainService: ResumeLeadApplicationPort,
  applicationId: string,
  error: unknown,
): Promise<never> {
  const message = error instanceof Error ? error.message : 'Enterprise application action failed';

  if (message === 'Application not found') {
    if (applicationId && await domainService.hasApplicationRead(applicationId)) {
      throw createDataScopeDeniedException();
    }
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
