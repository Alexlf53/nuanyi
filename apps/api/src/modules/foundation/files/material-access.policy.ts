import { Injectable, NotFoundException } from '@nestjs/common';
import { createAuthHttpException } from '../auth/auth-error-response';
import { MaterialAccessRouteRequest } from './material-access';

export const MATERIAL_ACCESS_LOOKUP = Symbol('MATERIAL_ACCESS_LOOKUP');

export interface MaterialAccessRecord {
  materialId: string;
  candidateUserId?: string | null;
  auditTaskId?: string | null;
  reviewerAccountIds?: string[];
  fileUrl?: string | null;
}

export interface MaterialAccessLookupPort {
  findMaterial(materialId: string): MaterialAccessRecord | null | undefined | Promise<MaterialAccessRecord | null | undefined>;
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

@Injectable()
export class MaterialAccessPolicyService {
  constructor(
    private readonly lookup: MaterialAccessLookupPort = new UnconfiguredMaterialAccessLookup(),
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

    if (!this.canAccess(request, material)) {
      throw createAuthHttpException(403, 'MATERIAL_ACCESS_FORBIDDEN', '无权访问该材料');
    }

    return { canAccess: true, material };
  }

  canAccess(request: MaterialAccessRouteRequest, material: MaterialAccessRecord): boolean {
    if (request.actorType === 'miniapp_user') {
      return material.candidateUserId === request.actorId;
    }

    if (request.actorType !== 'platform_admin' || !material.auditTaskId) {
      return false;
    }

    return !material.reviewerAccountIds?.length || material.reviewerAccountIds.includes(request.actorId);
  }
}
