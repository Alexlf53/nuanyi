import type { MiniappMaterialProviderContract } from './miniapp-material-provider';

export interface MiniappSafeDisabilityMaterialSummary {
  materialId: string;
  fileName: string;
  fileSize?: number;
  uploadedAt: string;
}

export type MiniappMaterialAccessRequest = ReturnType<MiniappMaterialProviderContract['createAccessRequest']>;

export interface MiniappSafeMaterialViewBase {
  id: string;
  label: string;
  description: string;
}

export interface MiniappSafeMaterialView extends MiniappSafeMaterialViewBase {
  stateText: string;
  availabilityText: string;
  futureText: string;
  actionText: string;
  actionDisabled: boolean;
  actionUnavailableText: string;
  actionKind: 'prepare_upload' | 'view_material' | 'unavailable';
  materialId?: string;
}

export function mapSyncedMaterialToCertificateMaterialView(
  requiredMaterials: MiniappSafeMaterialViewBase[],
  material: MiniappSafeDisabilityMaterialSummary | undefined,
): MiniappSafeMaterialView[] {
  return requiredMaterials.map((item) => {
    if (item.id !== 'certificate-material' || !material) {
      return {
        ...item,
        stateText: '待上传',
        availabilityText: '可准备材料',
        futureText: '准备后仍需确认提交',
        actionText: '选择材料',
        actionDisabled: false,
        actionUnavailableText: '请稍后再试',
        actionKind: 'prepare_upload',
      };
    }

    const fileSize = typeof material.fileSize === 'number' ? `，大小：${Math.round(material.fileSize / 1024)}KB` : '';
    const uploadedAt = material.uploadedAt ? `上传时间：${material.uploadedAt}` : '上传时间待同步';

    return {
      id: item.id,
      label: item.label,
      description: `${material.fileName}${fileSize}。${uploadedAt}`,
      stateText: '已同步',
      availabilityText: '材料摘要已同步',
      futureText: '可通过安全通道查看',
      actionText: '查看材料',
      actionDisabled: false,
      actionUnavailableText: '请稍后再试',
      actionKind: 'view_material',
      materialId: material.materialId,
    };
  });
}

export function createMiniappMaterialAccessRequest(
  material: Pick<MiniappSafeMaterialView, 'actionKind' | 'materialId'>,
  input: {
    baseUrl: string;
    miniappSessionUserId: string;
  },
): MiniappMaterialAccessRequest | undefined {
  if (material.actionKind !== 'view_material' || !material.materialId) {
    return undefined;
  }

  const baseUrl = input.baseUrl.replace(/\/$/, '');

  return {
    url: `${baseUrl}/api/v1/materials/${encodeURIComponent(material.materialId)}/miniapp`,
    header: {
      'x-miniapp-session-user-id': input.miniappSessionUserId,
    },
  };
}
