import { Injectable, NotFoundException } from '@nestjs/common';
import { createAuthHttpException } from '../auth/auth-error-response';
import { MaterialAccessRouteRequest } from './material-access';

export const MATERIAL_ACCESS_LOOKUP = Symbol('MATERIAL_ACCESS_LOOKUP');
export const MATERIAL_REVIEWER_SCOPE = Symbol('MATERIAL_REVIEWER_SCOPE');

export interface MaterialAccessRecord {
  materialId: string;
  candidateUserId?: string | null;
  enterpriseCompanyId?: string | null;
  enterpriseCompanyIds?: string[];
  enterpriseCompanyAccess?: 'all';
  auditTaskId?: string | null;
  reviewerAccountIds?: string[];
  fileUrl?: string | null;
}

export interface MaterialAccessLookupPort {
  findMaterial(materialId: string): MaterialAccessRecord | null | undefined | Promise<MaterialAccessRecord | null | undefined>;
}

export interface MaterialReviewerScopePort {
  canReviewMaterial(input: {
    reviewerAccountId: string;
    auditTaskId: string;
    materialId: string;
  }): boolean | undefined | Promise<boolean | undefined>;
}

export interface MaterialAccessPolicyDecision {
  canAccess: boolean;
  material?: MaterialAccessRecord;
}

export class InMemoryMaterialAccessLookup implements MaterialAccessLookupPort {
  private readonly materialsById: Map<string, MaterialAccessRecord>;

  constructor(records: MaterialAccessRecord[] = []) {
    this.materialsById = new Map(records.map((record) => [record.materialId, record]));
  }

  findMaterial(materialId: string): MaterialAccessRecord | null {
    return this.materialsById.get(materialId) ?? null;
  }
}

export class UnconfiguredMaterialAccessLookup implements MaterialAccessLookupPort {
  findMaterial(materialId: string): undefined {
    void materialId;

    return undefined;
  }
}

export class CompositeMaterialAccessLookup implements MaterialAccessLookupPort {
  constructor(private readonly lookups: readonly MaterialAccessLookupPort[]) {}

  async findMaterial(materialId: string): Promise<MaterialAccessRecord | null | undefined> {
    for (const lookup of this.lookups) {
      const result = await lookup.findMaterial(materialId);
      if (result !== null && result !== undefined) {
        return result;
      }
    }

    return null;
  }
}

export class UnconfiguredMaterialReviewerScope implements MaterialReviewerScopePort {
  canReviewMaterial(input: {
    reviewerAccountId: string;
    auditTaskId: string;
    materialId: string;
  }): undefined {
    void input;

    return undefined;
  }
}

@Injectable()
export class MaterialAccessPolicyService {
  constructor(
    private readonly lookup: MaterialAccessLookupPort = new UnconfiguredMaterialAccessLookup(),
    private readonly reviewerScope: MaterialReviewerScopePort = new UnconfiguredMaterialReviewerScope(),
  ) {}

  async assertCanAccess(request: MaterialAccessRouteRequest): Promise<MaterialAccessPolicyDecision> {
    const material = await this.lookup.findMaterial(request.materialId);

    if (material === undefined) {
      return { canAccess: true };
    }

    if (material === null) {
      throw new NotFoundException({
        success: false,
        error: {
          code: 'MATERIAL_ACCESS_NOT_FOUND',
          message: '材料不存在',
        },
      });
    }

    if (!(await this.canAccess(request, material))) {
      throw createAuthHttpException(403, 'MATERIAL_ACCESS_FORBIDDEN', '无权访问该材料');
    }

    // URL 只在 actor scope 已确认后才交给存储层，避免业务 controller 预检后绕过统一材料权限。
    return { canAccess: true, material };
  }

  async canAccess(request: MaterialAccessRouteRequest, material: MaterialAccessRecord): Promise<boolean> {
    if (request.actorType === 'miniapp_user') {
      return material.candidateUserId === request.actorId;
    }

    if (request.actorType === 'enterprise_account') {
      return !!request.companyId && (
        material.enterpriseCompanyAccess === 'all'
        ||
        material.enterpriseCompanyId === request.companyId
        || material.enterpriseCompanyIds?.includes(request.companyId) === true
      );
    }

    if (request.actorType !== 'platform_admin' || !material.auditTaskId) {
      return false;
    }

    if (material.reviewerAccountIds?.length) {
      return material.reviewerAccountIds.includes(request.actorId);
    }

    const scopedDecision = await this.reviewerScope.canReviewMaterial({
      reviewerAccountId: request.actorId,
      auditTaskId: material.auditTaskId,
      materialId: material.materialId,
    });

    return scopedDecision ?? true;
  }
}
