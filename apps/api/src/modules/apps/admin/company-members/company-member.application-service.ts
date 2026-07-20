import { companyMemberTierOptions, type CompanyMemberTierCode } from '@nuanyi/shared-kernel';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import {
  AdminCompanyMemberChangeLogDto,
  AdminCompanyMemberListItemDto,
  AdminCompanyMemberListQueryDto,
  AdminCompanyMemberTierDto,
  UpdateAdminCompanyMemberTierDto,
} from './company-member.dto';
import { AdminCompanyMemberPrismaRepository } from './company-member.prisma-repository';

const MAX_ADMIN_COMPANY_MEMBER_PAGE_SIZE = 100;
const COMPANY_MEMBER_TIER_NAME_MAP = new Map(
  companyMemberTierOptions.map((item) => [item.code, item.name] as const),
);

@Injectable()
export class AdminCompanyMemberApplicationService {
  constructor(
    @Inject(AdminCompanyMemberPrismaRepository)
    private readonly repository: AdminCompanyMemberPrismaRepository,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
  ) {}

  async list(query: AdminCompanyMemberListQueryDto): Promise<PageResponseDto<AdminCompanyMemberListItemDto>> {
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
        companyId: item.companyId,
        companyName: item.companyName,
        companyShortName: item.companyShortName,
        unifiedSocialCreditCode: item.unifiedSocialCreditCode,
        currentTier: toTierDto(item.tierCode),
        latestUpdatedAt: item.tierUpdatedAt,
      })),
      pagination: toPageMeta(page, pageSize, result.total),
    };
  }

  async updateTier(
    companyId: string,
    body: UpdateAdminCompanyMemberTierDto,
    requestContext: RequestContext,
  ): Promise<AdminCompanyMemberListItemDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    if (!hasDatabaseUrl()) {
      throw new NotFoundException('企业会员不存在');
    }

    const result = await this.repository.updateTier({
      companyId,
      tierCode: this.assertTierCode(body.tierCode),
      operatorAccountId: session.accountId,
    });

    return {
      companyId: result.companyId,
      companyName: result.companyName,
      companyShortName: result.companyShortName,
      unifiedSocialCreditCode: result.unifiedSocialCreditCode,
      currentTier: toTierDto(result.tierCode),
      latestUpdatedAt: result.tierUpdatedAt,
    };
  }

  async listChangeLogs(
    companyId: string,
    query: AdminCompanyMemberListQueryDto,
  ): Promise<PageResponseDto<AdminCompanyMemberChangeLogDto>> {
    const { page, pageSize } = this.normalizePageQuery(query);
    if (!hasDatabaseUrl()) {
      return {
        items: [],
        pagination: toPageMeta(page, pageSize, 0),
      };
    }

    const result = await this.repository.listChangeLogs({
      companyId,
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

  private assertTierCode(value: string): CompanyMemberTierCode {
    if (!COMPANY_MEMBER_TIER_NAME_MAP.has(value as CompanyMemberTierCode)) {
      throw new BadRequestException('企业会员等级不存在');
    }

    return value as CompanyMemberTierCode;
  }

  private normalizePageQuery(query: { page?: string | number; pageSize?: string | number }): {
    page: number;
    pageSize: number;
  } {
    const page = this.normalizePositiveInteger(query.page ?? 1, 'page');
    const pageSize = this.normalizePositiveInteger(query.pageSize ?? 20, 'pageSize');

    if (pageSize > MAX_ADMIN_COMPANY_MEMBER_PAGE_SIZE) {
      throw new BadRequestException(`企业会员每页数量不能超过 ${MAX_ADMIN_COMPANY_MEMBER_PAGE_SIZE}`);
    }

    return { page, pageSize };
  }

  private normalizePositiveInteger(value: string | number, field: 'page' | 'pageSize'): number {
    const numberValue = typeof value === 'string' ? Number(value.trim()) : value;

    if (!Number.isInteger(numberValue) || numberValue <= 0) {
      throw new BadRequestException(`企业会员分页参数 ${field} 不合法`);
    }

    return numberValue;
  }
}

function toTierDto(code: CompanyMemberTierCode): AdminCompanyMemberTierDto {
  return {
    code,
    name: COMPANY_MEMBER_TIER_NAME_MAP.get(code)!,
  };
}

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}
