import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  MINIAPP_JOB_EXPECTATION_MAX_ITEMS,
  type MiniappJobExpectationDto,
  type MiniappJobExpectationWriteDto,
  type MiniappJobExpectationPersistenceWriteDto,
} from '@nuanyi/shared-kernel';
import { createDataScopeDeniedException } from '../../foundation/auth/data-scope-policy';
import { MiniappJobExpectationPrismaRepository } from './miniapp-job-expectation.prisma-repository';
import { PrismaService } from '../../foundation/database/prisma.service';

@Injectable()
export class MiniappJobExpectationDomainService {
  constructor(
    @Inject(MiniappJobExpectationPrismaRepository)
    private readonly repository: MiniappJobExpectationPrismaRepository,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  list(scope: { userId: string | undefined }): Promise<MiniappJobExpectationDto[]> {
    return this.repository.list(this.requireUserId(scope));
  }

  async getCurrent(scope: { userId: string | undefined }): Promise<MiniappJobExpectationDto> {
    const current = await this.repository.getCurrent(this.requireUserId(scope));
    if (!current) {
      throw new BadRequestException('求职期望不存在');
    }
    return current;
  }

  async create(scope: { userId: string | undefined }, input: MiniappJobExpectationWriteDto): Promise<MiniappJobExpectationDto[]> {
    const userId = this.requireUserId(scope);
    if (await this.repository.count(userId) >= MINIAPP_JOB_EXPECTATION_MAX_ITEMS) {
      throw new BadRequestException({
        success: false,
        error: {
          code: 'MINIAPP_JOB_EXPECTATION_LIMIT_REACHED',
          message: `求职期望最多 ${MINIAPP_JOB_EXPECTATION_MAX_ITEMS} 条`,
        },
      });
    }
    await this.repository.create(userId, await this.validate(input));
    return this.repository.list(userId);
  }

  async update(
    scope: { userId: string | undefined },
    expectationId: string,
    input: MiniappJobExpectationWriteDto,
  ): Promise<MiniappJobExpectationDto[]> {
    const userId = this.requireUserId(scope);
    await this.assertOwner(userId, expectationId);
    await this.repository.update(userId, expectationId, await this.validate(input));
    return this.repository.list(userId);
  }

  async delete(scope: { userId: string | undefined }, expectationId: string): Promise<MiniappJobExpectationDto[]> {
    const userId = this.requireUserId(scope);
    await this.assertOwner(userId, expectationId);
    await this.repository.delete(userId, expectationId);
    return this.repository.list(userId);
  }

  async setCurrent(scope: { userId: string | undefined }, expectationId: string): Promise<MiniappJobExpectationDto[]> {
    const userId = this.requireUserId(scope);
    await this.assertOwner(userId, expectationId);
    await this.repository.setCurrent(userId, expectationId);
    return this.repository.list(userId);
  }

  private async assertOwner(userId: string, expectationId: string): Promise<void> {
    const ownerId = await this.repository.findOwnerId(expectationId);
    if (!ownerId) {
      throw new NotFoundException('求职期望不存在');
    }
    if (ownerId !== userId) {
      throw createDataScopeDeniedException();
    }
  }

  private async validate(input: MiniappJobExpectationWriteDto): Promise<MiniappJobExpectationPersistenceWriteDto> {
    const leaf = await this.prisma.jobCatalogLeaf.findUnique({ where: { id: input.jobCatalogLeafId } });
    if (!leaf) throw new BadRequestException('职位库叶子职位无效');
    const [province, city] = await Promise.all([
      this.prisma.administrativeDivision.findFirst({ where: { code: input.provinceCode, isActive: true, level: 1 } }),
      this.prisma.administrativeDivision.findFirst({ where: { code: input.cityCode, parentCode: input.provinceCode, isActive: true, level: 2 } }),
    ]);
    if (!province || !city || province.name !== input.provinceName || city.name !== input.cityName) {
      throw new BadRequestException('省市信息无效');
    }
    return { ...input, title: leaf.name, standardJobName: leaf.name, cities: [city.name], jobCatalogLevel1Name: leaf.level1Name, jobCatalogLevel2Name: leaf.level2Name };
  }

  private requireUserId(scope: { userId: string | undefined }): string {
    const userId = scope.userId?.trim();
    if (!userId) {
      throw new BadRequestException('用户登录状态必填');
    }
    return userId;
  }
}
