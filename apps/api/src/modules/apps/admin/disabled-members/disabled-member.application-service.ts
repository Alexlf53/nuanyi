import { disabledMemberTierOptions, type DisabledMemberTierCode } from '@nuanyi/shared-kernel';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import {
  AdminDisabledMemberChangeLogDto,
  AdminDisabledMemberListItemDto,
  AdminDisabledMemberListQueryDto,
  AdminDisabledMemberTierDto,
  UpdateAdminDisabledMemberTierDto,
} from './disabled-member.dto';
import { AdminDisabledMemberPrismaRepository } from './disabled-member.prisma-repository';

const MAX_ADMIN_DISABLED_MEMBER_PAGE_SIZE = 100;
const DISABLED_MEMBER_TIER_NAME_MAP = new Map(
  disabledMemberTierOptions.map((item) => [item.code, item.name] as const),
);

@Injectable()
export class AdminDisabledMemberApplicationService {
  constructor(
    @Inject(AdminDisabledMemberPrismaRepository)
    private readonly repository: AdminDisabledMemberPrismaRepository,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
  ) {}

  async list(query: AdminDisabledMemberListQueryDto): Promise<PageResponseDto<AdminDisabledMemberListItemDto>> {
    const { page, pageSize } = this.normalizePageQuery(query);

    if (!hasDatabaseUrl()) {
      return {
        items: [],
        pagination: toPageMeta(page, pageSize, 0),
      };
    }

    const result = await this.repository.list({
      keyword: query.keyword?.trim(),
      page,
      pageSize,
    });

    return {
      items: result.items.map((item) => ({
        userId: item.userId,
        name: item.name,
        disabilityType: item.disabilityType,
        disabilityLevel: item.disabilityLevel,
        certificateNumber: item.certificateNumber,
        currentTier: toTierDto(item.tierCode),
        latestUpdatedAt: item.tierUpdatedAt,
      })),
      pagination: toPageMeta(page, pageSize, result.total),
    };
  }

  async updateTier(
    userId: string,
    body: UpdateAdminDisabledMemberTierDto,
    requestContext: RequestContext,
  ): Promise<AdminDisabledMemberListItemDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    if (!hasDatabaseUrl()) {
      throw new NotFoundException('残疾人会员不存在');
    }

    const result = await this.repository.updateTier({
      userId,
      tierCode: this.assertTierCode(body.tierCode),
      operatorAccountId: session.accountId,
    });

    return {
      userId: result.userId,
      name: result.name,
      disabilityType: result.disabilityType,
      disabilityLevel: result.disabilityLevel,
      certificateNumber: result.certificateNumber,
      currentTier: toTierDto(result.tierCode),
      latestUpdatedAt: result.tierUpdatedAt,
    };
  }

  async listChangeLogs(
    userId: string,
    query: AdminDisabledMemberListQueryDto,
  ): Promise<PageResponseDto<AdminDisabledMemberChangeLogDto>> {
    const { page, pageSize } = this.normalizePageQuery(query);
    if (!hasDatabaseUrl()) {
      return {
        items: [],
        pagination: toPageMeta(page, pageSize, 0),
      };
    }

    const result = await this.repository.listChangeLogs({
      userId,
      page,
      pageSize,
    });

    return {
      items: result.items.map((item) => ({
        logId: item.logId,
        operatorName: item.operatorName,
        operatorAccountId: item.operatorAccountId,
        operatedAt: item.operatedAt,
        fromTier: toTierDto(item.fromTierCode),
        toTier: toTierDto(item.toTierCode),
      })),
      pagination: toPageMeta(page, pageSize, result.total),
    };
  }

  private assertTierCode(value: string): DisabledMemberTierCode {
    if (!DISABLED_MEMBER_TIER_NAME_MAP.has(value as DisabledMemberTierCode)) {
      throw new BadRequestException('残疾人会员等级不存在');
    }

    return value as DisabledMemberTierCode;
  }

  private normalizePageQuery(query: { page?: string | number; pageSize?: string | number }): {
    page: number;
    pageSize: number;
  } {
    const page = this.normalizePositiveInteger(query.page ?? 1, 'page');
    const pageSize = this.normalizePositiveInteger(query.pageSize ?? 20, 'pageSize');

    if (pageSize > MAX_ADMIN_DISABLED_MEMBER_PAGE_SIZE) {
      throw new BadRequestException(`残疾人会员每页数量不能超过 ${MAX_ADMIN_DISABLED_MEMBER_PAGE_SIZE}`);
    }

    return { page, pageSize };
  }

  private normalizePositiveInteger(value: string | number, field: 'page' | 'pageSize'): number {
    const numberValue = typeof value === 'string' ? Number(value.trim()) : value;

    if (!Number.isInteger(numberValue) || numberValue <= 0) {
      throw new BadRequestException(`残疾人会员分页参数 ${field} 不合法`);
    }

    return numberValue;
  }
}

function toTierDto(code: DisabledMemberTierCode): AdminDisabledMemberTierDto {
  return {
    code,
    name: DISABLED_MEMBER_TIER_NAME_MAP.get(code)!,
  };
}

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}
