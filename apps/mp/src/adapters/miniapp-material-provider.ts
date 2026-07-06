export interface MiniappMaterialUploadPreparationProviderContract {
  providerSource: 'dev-upload' | 'provider-upload';
  uploadMethod: 'POST';
  uploadUrl: string;
  uploadToken?: string;
  headers: Record<string, string>;
  maxFileSizeBytes: number;
  allowedMimeTypes: string[];
  note?: string;
}

export interface MiniappMaterialProviderStorageBoundary {
  signedUrl?: string;
  objectKey?: string;
  bucket?: string;
  internalPath?: string;
}

export interface MiniappMaterialProviderAuditBoundary {
  auditLog?: string;
  diagnostics?: string;
}

export interface MiniappMaterialProviderContract {
  prepareUpload(): Promise<MiniappMaterialUploadPreparationProviderContract>;
  createAccessRequest(materialId: string): { url: string; header: Record<string, string> };
}

export const MINIAPP_MATERIAL_PROVIDER_UNAVAILABLE_TITLE = '材料查看暂不可用';

export interface MiniappMaterialProviderFailureFeedback {
  available: false;
  title: string;
}

export function assertMaterialProviderBoundary(
  _input: MiniappMaterialProviderStorageBoundary & MiniappMaterialProviderAuditBoundary
) {
  return undefined;
}

export function createMiniappMaterialProviderFailureFeedback(
  input: MiniappMaterialProviderStorageBoundary & MiniappMaterialProviderAuditBoundary
): MiniappMaterialProviderFailureFeedback {
  assertMaterialProviderBoundary(input);

  return {
    available: false,
    title: MINIAPP_MATERIAL_PROVIDER_UNAVAILABLE_TITLE,
  };
}
