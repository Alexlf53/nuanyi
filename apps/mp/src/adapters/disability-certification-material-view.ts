import type { MiniappMaterialProviderContract } from './miniapp-material-provider';
import { createMiniappSessionHeader } from './miniapp-session';

export interface MiniappSafeDisabilityMaterialSummary {
  fileId: string;
  materialType?: 'certificate_front' | 'certificate_back' | 'supplementary';
  fileName: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt: string;
  thumbnail128Url?: string;
}

export type MiniappMaterialAccessRequest = ReturnType<MiniappMaterialProviderContract['createAccessRequest']>;

export interface MiniappSafeMaterialViewBase {
  id: string;
  materialType: 'certificate_front' | 'certificate_back' | 'supplementary';
  label: string;
  description: string;
  maxCount: number;
}

export interface MiniappSafeMaterialView extends MiniappSafeMaterialViewBase {
  stateText: string;
  availabilityText: string;
  futureText: string;
  actionText: string;
  actionDisabled: boolean;
  actionUnavailableText: string;
  actionKind: 'prepare_upload' | 'view_material' | 'unavailable';
  fileId?: string;
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt?: string;
  thumbnail128Url?: string;
}

export function mapSyncedMaterialToCertificateMaterialView(
  requiredMaterials: MiniappSafeMaterialViewBase[],
  materials: MiniappSafeDisabilityMaterialSummary[] | undefined,
): MiniappSafeMaterialView[] {
  const normalizedMaterials = materials ?? [];
  return requiredMaterials.flatMap((item) => {
    const matching = normalizedMaterials.filter((material) => material.materialType === item.materialType);
    if (matching.length === 0) {
      return [createPendingMaterialView(item)];
    }
    return matching.map((material) => createSyncedMaterialView(item, material));
  });
}

function createPendingMaterialView(item: MiniappSafeMaterialViewBase): MiniappSafeMaterialView {
  return {
    ...item,
    stateText: '待上传',
    availabilityText: '可上传',
    futureText: item.materialType === 'supplementary' ? '支持图片或 PDF，最多 5 份' : '仅支持图片，限 1 张',
    actionText: '选择材料',
    actionDisabled: false,
    actionUnavailableText: '请稍后再试',
    actionKind: 'prepare_upload',
  };
}

function createSyncedMaterialView(
  item: MiniappSafeMaterialViewBase,
  material: MiniappSafeDisabilityMaterialSummary,
): MiniappSafeMaterialView {
  const fileSize = typeof material.fileSize === 'number' ? `，大小：${Math.round(material.fileSize / 1024)}KB` : '';
  const uploadedAt = material.uploadedAt ? `上传时间：${material.uploadedAt}` : '上传时间待同步';

  return {
    id: item.id,
    materialType: item.materialType,
    label: item.label,
    description: `${material.fileName}${fileSize}。${uploadedAt}`,
    maxCount: item.maxCount,
    stateText: '已同步',
    availabilityText: '材料摘要已同步',
    futureText: '可通过安全通道查看',
    actionText: '查看材料',
    actionDisabled: false,
    actionUnavailableText: '请稍后再试',
    actionKind: 'view_material',
    fileId: material.fileId,
    fileName: material.fileName,
    mimeType: material.mimeType,
    fileSize: material.fileSize,
    uploadedAt: material.uploadedAt,
    thumbnail128Url: material.thumbnail128Url,
  };
}

export function createMiniappMaterialAccessRequest(
  material: Pick<MiniappSafeMaterialView, 'actionKind' | 'fileId'>,
  input: {
    baseUrl: string;
    miniappSessionUserId: string;
  },
): MiniappMaterialAccessRequest | undefined {
  if (material.actionKind !== 'view_material' || !material.fileId) {
    return undefined;
  }

  return createMiniappMaterialAccessRequestByFileId(material.fileId, input);
}

export function createMiniappMaterialAccessRequestByFileId(
  fileId: string,
  input: {
    baseUrl: string;
    miniappSessionUserId: string;
  },
): MiniappMaterialAccessRequest {
  const baseUrl = input.baseUrl.replace(/\/$/, '');

  return {
    url: `${baseUrl}/api/v1/materials/${encodeURIComponent(fileId)}/miniapp`,
    header: createMiniappSessionHeader(),
  };
}
