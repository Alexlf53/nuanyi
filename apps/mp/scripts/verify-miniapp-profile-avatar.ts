import assert from 'node:assert/strict';

const requests: Array<{ url: string; method?: string; data?: unknown; header?: Record<string, string> }> = [];
let uploadedBody: unknown;
let downloadedRequest: { url: string; header?: Record<string, string> } | undefined;

Object.assign(globalThis, {
  uni: {
    getStorageSync: () => ({ token: 'candidate-token', userId: 'candidate-1' }),
    showToast: () => undefined,
    getFileSystemManager: () => ({
      readFile: ({ success }: { success: (result: { data: ArrayBuffer }) => void }) => success({ data: new ArrayBuffer(8) }),
    }),
    request: (options: {
      url: string;
      method?: string;
      data?: unknown;
      header?: Record<string, string>;
      success: (response: { statusCode: number; data: unknown }) => void;
    }) => {
      requests.push(options);
      if (options.url.endsWith('/prepare')) {
        options.success({
          statusCode: 201,
          data: { data: { fileId: 'file-1', uploadUrl: '/uploads/file-1', uploadToken: 'upload-token', headers: { 'x-storage-key': 'avatar/file-1' } } },
        });
      } else if (options.url.endsWith('/uploads/file-1')) {
        uploadedBody = options.data;
        options.success({ statusCode: 204, data: {} });
      } else {
        options.success({
          statusCode: 201,
          data: { data: { fileId: 'file-1', fileName: 'avatar.png', mimeType: 'image/png', fileSize: 1024, readUrl: '/api/v1/files/file-1' } },
        });
      }
      return { onProgressUpdate: () => undefined };
    },
    downloadFile: (options: {
      url: string;
      header?: Record<string, string>;
      success: (response: { statusCode: number; tempFilePath: string }) => void;
    }) => {
      downloadedRequest = options;
      options.success({ statusCode: 200, tempFilePath: 'wxfile://avatar.png' });
    },
  },
});

const {
  commitMiniappProfileAvatarUpload,
  loadMiniappProfileAvatarImage,
  prepareMiniappProfileAvatarUpload,
  uploadMiniappProfileAvatar,
} = await import('../src/adapters/miniapp-profile-avatar-api.ts');
const { mapMiniappResumeResponse } = await import('../src/adapters/miniapp-resume-mapper.ts');

const uploadInput = { fileName: 'avatar.png', mimeType: 'image/png' as const, fileSize: 1024 };
const prepared = await prepareMiniappProfileAvatarUpload(uploadInput);
await uploadMiniappProfileAvatar(prepared, 'wxfile://avatar.png');
const avatar = await commitMiniappProfileAvatarUpload({ ...uploadInput, fileId: prepared.fileId, uploadToken: prepared.uploadToken });
const localPath = await loadMiniappProfileAvatarImage(avatar);

assert.deepEqual(requests[0].data, uploadInput, 'prepare must submit only formal avatar metadata');
assert.match(requests[0].url, /\/api\/v1\/miniapp\/profile\/avatar\/prepare$/, 'avatar preparation must use the formal API');
assert.equal(requests[0].header?.Authorization, 'Bearer candidate-token', 'prepare must use the current session');
assert.equal(requests[1].header?.['x-upload-token'], 'upload-token', 'byte upload must use the prepared upload token');
assert.ok(uploadedBody instanceof ArrayBuffer, 'byte upload must send the selected local file');
assert.deepEqual(requests[2].data, { ...uploadInput, fileId: 'file-1', uploadToken: 'upload-token' }, 'commit must use the prepared file id and upload token');
assert.match(requests[2].url, /\/api\/v1\/miniapp\/profile\/avatar$/, 'avatar confirmation must use the formal API');
assert.equal(downloadedRequest?.header?.Authorization, 'Bearer candidate-token', 'avatar read must use the current session');
assert.equal(localPath, 'wxfile://avatar.png', 'avatar read must return the local temporary path');

const mappedResume = mapMiniappResumeResponse({
  resumeId: 'resume-1',
  userId: 'candidate-1',
  avatar,
  basicInfo: { name: '王明' },
  disabilityInfo: {},
  experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
  accessibilityTags: [],
  attachments: [],
  updatedAt: '2026-07-28T00:00:00.000Z',
});

assert.deepEqual(mappedResume?.avatar, avatar, 'resume read model must retain the formal avatar DTO');

console.info('miniapp profile avatar upload verification passed');
