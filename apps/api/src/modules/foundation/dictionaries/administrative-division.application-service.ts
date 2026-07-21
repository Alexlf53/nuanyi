import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdministrativeDivisionLevel,
  type AdministrativeDivisionDto,
  type AdministrativeDivisionListDto,
} from '@nuanyi/shared-kernel';

import { AdministrativeDivisionRepository } from './administrative-division.repository';

export interface AdministrativeDivisionQueryDto {
  parentCode?: unknown;
}

@Injectable()
export class AdministrativeDivisionApplicationService {
  constructor(
    @Inject(AdministrativeDivisionRepository)
    private readonly repository: AdministrativeDivisionRepository,
  ) {}

  async list(query: AdministrativeDivisionQueryDto): Promise<AdministrativeDivisionListDto> {
    const parentCode = this.normalizeParentCode(query.parentCode);

    if (!parentCode) {
      return { items: (await this.repository.listActiveProvinces()).map((division) => this.toDto(division)) };
    }

    const parent = await this.repository.findActiveByCode(parentCode);
    if (!parent) {
      throw new NotFoundException({
        success: false,
        error: {
          code: 'ADMINISTRATIVE_DIVISION_PARENT_NOT_FOUND',
          message: '上级行政区划不存在或已停用',
        },
      });
    }

    return { items: (await this.repository.listActiveChildren(parent.code)).map((division) => this.toDto(division)) };
  }

  private normalizeParentCode(value: unknown): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (typeof value !== 'string') {
      throw this.invalidParentCode();
    }

    const parentCode = value.trim();
    if (!/^(\d{2}|\d{4}|\d{6}|\d{9})$/.test(parentCode)) {
      throw this.invalidParentCode();
    }

    return parentCode;
  }

  private invalidParentCode(): BadRequestException {
    return new BadRequestException({
      success: false,
      error: {
        code: 'ADMINISTRATIVE_DIVISION_PARENT_CODE_INVALID',
        message: '上级行政区划代码格式无效',
      },
    });
  }

  private toDto(division: { code: string; name: string; level: number; parentCode: string | null }): AdministrativeDivisionDto {
    return {
      code: division.code,
      name: division.name,
      level: division.level as AdministrativeDivisionLevel,
      parentCode: division.parentCode ?? undefined,
    };
  }
}
