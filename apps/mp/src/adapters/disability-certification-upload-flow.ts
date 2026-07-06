import {
  prepareMiniappDisabilityCertificationUpload,
  uploadPreparedDisabilityCertificationMaterial,
  type MiniappDisabilityCertificationUploadPreparationDto,
  type PrepareMiniappDisabilityCertificationUploadRequestDto,
  type SubmitMiniappDisabilityCertificationMaterialDto
} from './miniapp-disability-certification-api';
import type { SafeDisabilityCertificationMaterialView } from './disability-certification-upload-adapter';
import type { MiniappMaterialUploadPreparationProviderContract } from './miniapp-material-provider';

type MiniappMaterialUploadPreparationRuntimeContract =
  Pick<MiniappMaterialUploadPreparationProviderContract, 'uploadMethod' | 'uploadUrl' | 'uploadToken' | 'headers' | 'maxFileSizeBytes' | 'allowedMimeTypes'>;

export interface PreparedDisabilityCertificationMaterial {
  view: SafeDisabilityCertificationMaterialView;
  material: SubmitMiniappDisabilityCertificationMaterialDto;
  prepared: MiniappDisabilityCertificationUploadPreparationDto & MiniappMaterialUploadPreparationRuntimeContract;
}

const defaultUploadCandidate: PrepareMiniappDisabilityCertificationUploadRequestDto = {
  fileName: 'disability-certificate.png',
  mimeType: 'image/png',
  fileSize: 1024
};

export async function prepareDisabilityCertificationMaterialUpload(
  view: SafeDisabilityCertificationMaterialView
): Promise<PreparedDisabilityCertificationMaterial> {
  if (view.actionKind !== 'prepare_upload' || view.actionDisabled) {
    throw new Error(view.actionUnavailableText);
  }

  const prepared = await prepareMiniappDisabilityCertificationUpload(defaultUploadCandidate) as MiniappDisabilityCertificationUploadPreparationDto & MiniappMaterialUploadPreparationRuntimeContract;

  if (
    prepared.uploadMethod !== 'POST' ||
    !prepared.uploadUrl ||
    !prepared.uploadToken ||
    !prepared.headers ||
    prepared.maxFileSizeBytes < defaultUploadCandidate.fileSize! ||
    !prepared.allowedMimeTypes.includes(defaultUploadCandidate.mimeType!)
  ) {
    throw new Error('材料准备暂不可用');
  }

  const material = await uploadPreparedDisabilityCertificationMaterial(prepared, defaultUploadCandidate);

  return {
    prepared,
    material,
    view: {
      ...view,
      description: `${material.fileName}，大小：${Math.round((material.fileSize ?? 0) / 1024)}KB。待确认提交`,
      stateText: '已准备',
      availabilityText: '材料已准备',
      futureText: '确认后可提交审核',
      actionText: '更换材料',
      actionDisabled: false,
      actionUnavailableText: '材料已准备，可继续确认提交',
      actionKind: 'prepare_upload'
    }
  };
}
