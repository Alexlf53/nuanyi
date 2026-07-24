export interface FileMetadataWriteInput {
  id: string;
  fileName: string;
  mimeType?: string;
  fileSize?: number;
  publicUrl: string;
  ownerType: 'company' | 'user' | 'platform';
  ownerId: string;
  purpose: 'business_license' | 'company_logo' | 'company_album' | 'profile_avatar' | 'disability_certificate' | 'resume_attachment';
}

export function toFileCreateData(input: FileMetadataWriteInput): Record<string, unknown> {
  return {
    id: input.id,
    fileName: input.fileName,
    mimeType: input.mimeType ?? null,
    fileSize: input.fileSize ?? null,
    publicUrl: input.publicUrl,
    ownerType: input.ownerType,
    ownerId: input.ownerId,
    purpose: input.purpose,
  };
}
