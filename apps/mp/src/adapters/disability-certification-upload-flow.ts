import type { SafeDisabilityCertificationMaterialView } from './disability-certification-upload-adapter';

export function prepareDisabilityCertificationMaterialUpload(
  view: SafeDisabilityCertificationMaterialView
): never {
  if (view.actionKind !== 'prepare_upload' || view.actionDisabled) {
    throw new Error(view.actionUnavailableText);
  }

  throw new Error('认证资料暂不可提交，请稍后再试。');
}
