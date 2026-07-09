import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import {
  EnterpriseApplicationQuery,
  ResumeLeadDomainService,
} from '../../../domain/applications/resume-lead.domain-service';
import { RESUME_LEAD_PRISMA_READ_REPOSITORY, ResumeLeadPrismaReadRepositoryPort } from '../../../domain/applications/resume-lead.prisma-read-repository';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import {
  toEnterpriseApplicationActionResult,
  toEnterpriseApplicationDetail,
  toEnterpriseApplicationListItem,
} from '../../resume-lead.mapper';
import {
  EnterpriseApplicationActionResultDto,
  EnterpriseApplicationDetailDto,
  EnterpriseApplicationListItemDto,
  InviteEnterpriseApplicationInterviewRequestDto,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
} from './application.dto';

@Injectable()
export class EnterpriseApplicationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(RESUME_LEAD_PRISMA_READ_REPOSITORY)
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null = null,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
  ) {}

  list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseApplicationQuery,
  ): Promise<PageResponseDto<EnterpriseApplicationListItemDto>> {
    return this.listRead(scope, query);
  }

  async listRead(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseApplicationQuery,
  ): Promise<PageResponseDto<EnterpriseApplicationListItemDto>> {
    const page = await this.domainService.listEnterpriseApplicationsRead(scope, query);

    return {
      items: page.items.map((application) => toEnterpriseApplicationListItem(this.attachLatestInterview(scope, application))),
      pagination: page.pagination,
    };
  }

  getDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
  ): Promise<EnterpriseApplicationDetailDto> {
    return this.getDetailRead(scope, applicationId);
  }

  async getDetailRead(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
  ): Promise<EnterpriseApplicationDetailDto> {
    try {
      return toEnterpriseApplicationDetail(
        this.attachLatestInterview(scope, await this.domainService.getEnterpriseApplicationRead(scope, applicationId)),
      );
    } catch (error) {
      mapEnterpriseApplicationActionError(error);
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
        await this.domainService.markEnterpriseApplicationSuitable(scope, applicationId, body ?? {}),
      );
    } catch (error) {
      mapEnterpriseApplicationActionError(error);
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
        await this.domainService.markEnterpriseApplicationNotSuitable(scope, applicationId, body ?? {}),
      );
    } catch (error) {
      mapEnterpriseApplicationActionError(error);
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
      );

      return toEnterpriseApplicationActionResult(application, interview);
    } catch (error) {
      mapEnterpriseApplicationActionError(error);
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
    return {
      attachmentId: attachment.attachmentId,
      downloadUrl: this.materialAccessService.createDevUploadResult({
        userId: attachment.userId,
        fileName: attachment.fileName,
        mimeType: attachment.fileType,
        fileSize: attachment.fileSize,
      }).fileUrl,
    };
  }

  private attachLatestInterview(scope: { companyId: string | undefined; accountId: string | undefined }, application: any) {
    const latestInterview = this.domainService
      .listEnterpriseInterviews(scope, {})
      .items
      .find((item) => item.application.applicationId === application.applicationId)?.interview;

    return latestInterview ? { ...application, latestInterview } : application;
  }
}

function mapEnterpriseApplicationActionError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Enterprise application action failed';

  if (message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
