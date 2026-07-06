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

export function assertMaterialProviderBoundary(
  _input: MiniappMaterialProviderStorageBoundary & MiniappMaterialProviderAuditBoundary
) {
  return undefined;
}
