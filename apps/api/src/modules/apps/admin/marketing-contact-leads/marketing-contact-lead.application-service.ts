import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeliveryLeadStatus } from '@nuanyi/shared-kernel';
import { MarketingContactLeadDomainService } from '../../../domain/marketing-contact-leads/marketing-contact-lead.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import type {
  AdminMarketingContactLeadDetailDto,
  AdminMarketingContactLeadListItemDto,
  AdminMarketingContactLeadListQueryDto,
  AdminMarketingContactLeadListResponseDto,
  AssignMarketingContactLeadRequestDto,
  CompleteMarketingContactLeadRequestDto,
  FollowMarketingContactLeadRequestDto,
} from './marketing-contact-lead.dto';

@Injectable()
export class AdminMarketingContactLeadApplicationService {
  constructor(
    @Inject(MarketingContactLeadDomainService)
    private readonly domainService: MarketingContactLeadDomainService,
    @Inject(AdminSessionService)
    private readonly adminSession: AdminSessionService,
  ) {}

  async list(
    query: AdminMarketingContactLeadListQueryDto,
  ): Promise<AdminMarketingContactLeadListResponseDto> {
    const normalized = normalizeListQuery(query);
    const result = await this.domainService.list(normalized);
    return {
      items: result.items.map(toListItem),
      pagination: {
        page: normalized.page,
        pageSize: normalized.pageSize,
        totalItems: result.totalItems,
        totalPages: Math.ceil(result.totalItems / normalized.pageSize),
        hasMore: normalized.page * normalized.pageSize < result.totalItems,
      },
      statusCounts: result.statusCounts,
    };
  }

  async getDetail(leadId: string): Promise<AdminMarketingContactLeadDetailDto> {
    try {
      return toDetail(
        await this.domainService.getById(normalizeLeadId(leadId)),
      );
    } catch (error) {
      mapError(error);
    }
  }

  async assign(
    leadId: string,
    body: AssignMarketingContactLeadRequestDto,
  ): Promise<AdminMarketingContactLeadDetailDto> {
    try {
      return toDetail(
        await this.domainService.assign(
          normalizeLeadId(leadId),
          requireText(body.assignedTo, '分配对象不能为空'),
        ),
      );
    } catch (error) {
      mapError(error);
    }
  }

  async follow(
    leadId: string,
    body: FollowMarketingContactLeadRequestDto,
    requestContext: RequestContext,
  ): Promise<AdminMarketingContactLeadDetailDto> {
    try {
      if (
        body.contactTarget !== 'enterprise' &&
        body.contactTarget !== 'jobseeker'
      ) {
        throw new BadRequestException('跟进对象无效');
      }
      return toDetail(
        await this.domainService.follow(normalizeLeadId(leadId), {
          operatorId:
            this.adminSession.fromRequestContext(requestContext).accountId,
          contactTarget: body.contactTarget,
          note: body.note?.trim() || undefined,
          nextFollowAt: body.nextFollowAt,
        }),
      );
    } catch (error) {
      mapError(error);
    }
  }

  async complete(
    leadId: string,
    body: CompleteMarketingContactLeadRequestDto,
  ): Promise<AdminMarketingContactLeadDetailDto> {
    try {
      return toDetail(
        await this.domainService.complete(
          normalizeLeadId(leadId),
          requireText(body.completionReason, '完单原因不能为空'),
        ),
      );
    } catch (error) {
      mapError(error);
    }
  }
}

function normalizeStatus(
  status: AdminMarketingContactLeadListItemDto['status'] | undefined,
) {
  if (
    status === undefined ||
    status === DeliveryLeadStatus.PendingAssignment ||
    status === DeliveryLeadStatus.PendingFollow ||
    status === DeliveryLeadStatus.Following ||
    status === DeliveryLeadStatus.Completed
  ) {
    return status;
  }
  throw new BadRequestException('官网联系线索状态无效');
}

function normalizeListQuery(query: AdminMarketingContactLeadListQueryDto) {
  const identity = query.identity;
  if (
    identity !== undefined &&
    identity !== 'enterprise' &&
    identity !== 'jobseeker'
  ) {
    throw new BadRequestException('官网联系线索身份无效');
  }

  const createdAtFrom = normalizeDateBoundary(
    query.dateFrom,
    'dateFrom',
    'start',
  );
  const createdAtTo = normalizeDateBoundary(query.dateTo, 'dateTo', 'end');
  if (createdAtFrom && createdAtTo && createdAtFrom > createdAtTo) {
    throw new BadRequestException('官网联系线索日期范围无效');
  }

  return {
    identity,
    status: normalizeStatus(query.status),
    keyword: normalizeKeyword(query.keyword),
    createdAtFrom,
    createdAtTo,
    page: normalizePositiveInteger(query.page, 1, 'page'),
    pageSize: normalizePositiveInteger(query.pageSize, 20, 'pageSize', 100),
  };
}

function normalizeKeyword(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const normalized = value.trim();
  if (!normalized || normalized.length > 100) {
    throw new BadRequestException('官网联系线索关键词无效');
  }
  return normalized;
}

function normalizePositiveInteger(
  value: string | undefined,
  fallback: number,
  field: 'page' | 'pageSize',
  max?: number,
): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (
    !Number.isInteger(parsed) ||
    parsed <= 0 ||
    (max !== undefined && parsed > max)
  ) {
    throw new BadRequestException(`官网联系线索分页参数 ${field} 无效`);
  }
  return parsed;
}

function normalizeDateBoundary(
  value: string | undefined,
  field: 'dateFrom' | 'dateTo',
  boundary: 'start' | 'end',
): string | undefined {
  if (value === undefined) return undefined;
  const normalized = value.trim();
  if (!normalized)
    throw new BadRequestException(`官网联系线索日期参数 ${field} 无效`);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(normalized)
    ? new Date(
        `${normalized}T${boundary === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`,
      )
    : new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    throw new BadRequestException(`官网联系线索日期参数 ${field} 无效`);
  }
  return date.toISOString();
}

function toListItem(
  lead: Awaited<ReturnType<MarketingContactLeadDomainService['getById']>>,
): AdminMarketingContactLeadListItemDto {
  return {
    leadId: lead.leadId,
    identity: lead.identity,
    status: lead.status,
    phone: lead.phone,
    companyName: lead.companyName,
    contactName: lead.contactName,
    position: lead.position,
    jobseekerName: lead.jobseekerName,
    createdAt: lead.createdAt,
    latestUpdatedAt: lead.updatedAt,
  };
}

function toDetail(
  lead: Awaited<ReturnType<MarketingContactLeadDomainService['getById']>>,
): AdminMarketingContactLeadDetailDto {
  return {
    ...toListItem(lead),
    selfJobSeeking: lead.selfJobSeeking,
    disabilityType: lead.disabilityType,
    disabilityLevel: lead.disabilityLevel,
    hasCertificate: lead.hasCertificate,
    assignedTo: lead.assignedTo,
    assignedStaffId: lead.assignedStaffId,
    latestRemark: lead.latestRemark,
    completionReason: lead.completionReason,
    followRecords: lead.followRecords,
  };
}

function normalizeLeadId(leadId: string): string {
  const normalized = leadId.trim();
  if (!normalized) throw new BadRequestException('线索 ID 无效');
  return normalized;
}

function requireText(value: string | undefined, message: string): string {
  const normalized = value?.trim();
  if (!normalized) throw new BadRequestException(message);
  return normalized;
}

function mapError(error: unknown): never {
  if (
    error instanceof BadRequestException ||
    error instanceof NotFoundException
  )
    throw error;
  if (
    error instanceof Error &&
    error.message === 'Marketing contact lead not found'
  ) {
    throw new NotFoundException('官网联系线索不存在');
  }
  throw new BadRequestException(
    error instanceof Error ? error.message : '官网联系线索处理失败',
  );
}
