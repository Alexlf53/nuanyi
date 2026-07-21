import type {
  CommitCompanyAlbumUploadRequestDto,
  CompanyAlbumItemDto,
  CompanyAlbumListDto,
  PrepareCompanyAlbumUploadResultDto,
} from '@nuanyi/shared-kernel';

import {
  buildEnterpriseApiHeaders,
  requestEnterpriseApiFile,
  requestEnterpriseApiData,
  resolveEnterpriseApiUrl,
} from '../../enterprise-session/enterprise-api-transport';

const fallbackMessage = '公司相册暂不可用，请稍后重试。';

export function listCompanyAlbum() {
  return requestEnterpriseApiData<CompanyAlbumListDto>('/enterprise/company/album', { method: 'GET', cache: 'no-store', fallbackMessage });
}

export function readCompanyAlbumPreview(readUrl: string) {
  return requestEnterpriseApiFile(readUrl, { method: 'GET', cache: 'no-store', fallbackMessage });
}

export function deleteCompanyAlbumItem(albumItemId: string) {
  return requestEnterpriseApiData(`/enterprise/company/album/${encodeURIComponent(albumItemId)}`, { method: 'DELETE', fallbackMessage });
}

export function reorderCompanyAlbum(albumItemIds: string[]) {
  return requestEnterpriseApiData<CompanyAlbumListDto>('/enterprise/company/album/order', {
    method: 'PUT', body: JSON.stringify({ albumItemIds }), fallbackMessage,
  });
}

export async function uploadCompanyAlbumFile(file: File, onProgress: (percent: number) => void): Promise<CompanyAlbumItemDto> {
  const prepared = await requestEnterpriseApiData<PrepareCompanyAlbumUploadResultDto>('/enterprise/company/album/prepare', {
    method: 'POST', body: JSON.stringify({ fileName: file.name, mimeType: file.type, fileSize: file.size }), fallbackMessage,
  });
  await uploadPreparedImage(prepared, file, onProgress);
  const payload: CommitCompanyAlbumUploadRequestDto = {
    uploadToken: prepared.uploadToken, fileId: prepared.fileId, fileName: prepared.fileName,
    fileUrl: prepared.fileUrl, mimeType: prepared.mimeType, fileSize: prepared.fileSize,
  };
  return requestEnterpriseApiData<CompanyAlbumItemDto>('/enterprise/company/album', {
    method: 'POST', body: JSON.stringify(payload), fallbackMessage,
  });
}

function uploadPreparedImage(prepared: PrepareCompanyAlbumUploadResultDto, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open(prepared.uploadMethod, resolveEnterpriseApiUrl(prepared.uploadUrl));
    Object.entries(buildEnterpriseApiHeaders({ ...prepared.headers, 'content-type': file.type })).forEach(([name, value]) => request.setRequestHeader(name, String(value)));
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100)); };
    request.onload = () => request.status >= 200 && request.status < 300 ? resolve() : reject(new Error('图片上传失败，请稍后重试。'));
    request.onerror = () => reject(new Error('图片上传失败，请稍后重试。'));
    request.send(file);
  });
}
