import assert from 'node:assert/strict';

const requests: Array<{ url: string; method?: string; data?: unknown; header?: Record<string, string> }> = [];
let uploadedBody: unknown;
let downloadedRequest: { url: string; header?: Record<string, string> } | undefined;
let downloadSucceeds = true;
let downloadStatusCode = 200;
let avatarPrepareError: string | undefined;
const toasts: string[] = [];
let session: { token: string; userId: string } | undefined = { token: 'candidate-token', userId: 'candidate-1' };
const resumeResponse = {
  resumeId: 'resume-1',
  userId: 'candidate-1',
  avatar: {
    fileId: 'file-1',
    fileName: 'avatar.png',
    mimeType: 'image/png',
    fileSize: 1024,
    readUrl: '/api/v1/files/file-1',
    thumbnail128Url: '/api/v1/miniapp/profile/avatar/thumbnail/128',
    thumbnail256Url: '/api/v1/miniapp/profile/avatar/thumbnail/256',
  },
  basicInfo: { name: '王明' },
  disabilityInfo: {},
  experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
  accessibilityTags: [],
  attachments: [],
  updatedAt: '2026-07-28T00:00:00.000Z',
};

Object.assign(globalThis, {
  uni: {
    getStorageSync: () => session,
    removeStorageSync: () => { session = undefined; },
    showToast: ({ title }: { title: string }) => toasts.push(title),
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
        if (avatarPrepareError) {
          options.success({ statusCode: 400, data: { error: { message: avatarPrepareError } } });
          return { onProgressUpdate: () => undefined };
        }
        options.success({
          statusCode: 201,
          data: { data: { fileId: 'file-1', uploadUrl: '/uploads/file-1', uploadToken: 'upload-token', headers: { 'x-storage-key': 'avatar/file-1' } } },
        });
      } else if (options.url.endsWith('/uploads/file-1')) {
        uploadedBody = options.data;
        options.success({ statusCode: 204, data: {} });
      } else if (options.url.endsWith('/api/v1/miniapp/resume/current')) {
        options.success({ statusCode: 200, data: { data: resumeResponse } });
      } else {
        options.success({
          statusCode: 201,
          data: { data: resumeResponse.avatar },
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
      if (downloadSucceeds) {
        options.success({ statusCode: downloadStatusCode, tempFilePath: 'wxfile://avatar.png' });
        return;
      }
      (options as typeof options & { fail: () => void }).fail();
    },
  },
});
const originalSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = ((() => 1) as unknown) as typeof setTimeout;

const {
  commitMiniappProfileAvatarUpload,
  loadMiniappProfileAvatarImage,
  loadMiniappProfileAvatarOriginalImage,
  prepareMiniappProfileAvatarUpload,
  uploadMiniappProfileAvatar,
} = await import('../src/adapters/miniapp-profile-avatar-api.ts');
const { mapMiniappResumeResponse } = await import('../src/adapters/miniapp-resume-mapper.ts');
const { getProfileOverview } = await import('../src/adapters/profile-adapter.ts');
const { loadCurrentResume } = await import('../src/adapters/resume-adapter.ts');
const { registerMiniappSession401Recovery } = await import('../src/adapters/miniapp-session-recovery.ts');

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
assert.match(downloadedRequest?.url ?? '', /\/thumbnail\/128$/, 'compact avatar display must prefer the formal 128 thumbnail');
assert.equal(localPath, 'wxfile://avatar.png', 'avatar read must return the local temporary path');

await loadMiniappProfileAvatarImage(avatar, 'large');
assert.match(downloadedRequest?.url ?? '', /\/thumbnail\/256$/, 'large avatar display must prefer the formal 256 thumbnail');
await loadMiniappProfileAvatarOriginalImage(avatar);
assert.match(downloadedRequest?.url ?? '', /\/api\/v1\/files\/file-1$/, 'avatar preview must read the original only on demand');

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

downloadSucceeds = false;
const editorResume = await loadCurrentResume();
assert.equal(editorResume?.basicInfo.name, '王明', 'editor resume data must remain available when the avatar file cannot be downloaded');
assert.equal(await loadMiniappProfileAvatarImage(avatar), undefined, 'failed avatar download must fall back to the avatar placeholder');
assert.equal(await loadMiniappProfileAvatarImage(avatar), undefined, 'repeated avatar failures must remain non-blocking');
assert.deepEqual(toasts, ['头像读取失败，请刷新重试'], 'avatar download failure must show one stage-specific retry toast');

const profile = await getProfileOverview();
assert.equal(profile.name, '王明', 'profile data must remain available when the avatar file cannot be downloaded');
assert.equal(profile.avatarUrl, undefined, 'profile must render its name fallback after avatar download failure');

session = { token: 'candidate-token', userId: 'candidate-1' };
downloadSucceeds = true;
downloadStatusCode = 401;
registerMiniappSession401Recovery(() => { session = undefined; });
assert.equal(await loadMiniappProfileAvatarImage(avatar), undefined, '401 avatar download must still stop image rendering');
assert.equal(session, undefined, '401 avatar download must preserve the registered session recovery');
assert.deepEqual(toasts, ['头像读取失败，请刷新重试'], '401 recovery must not add a duplicate read retry toast');

session = { token: 'candidate-token', userId: 'candidate-1' };
avatarPrepareError = '头像图片大小无效';
const toastCountBeforePrepareFailure = toasts.length;
await assert.rejects(
  () => prepareMiniappProfileAvatarUpload(uploadInput),
  /头像图片大小无效/,
  'avatar upload preparation must retain the API error message',
);
assert.equal(toasts.length, toastCountBeforePrepareFailure, 'avatar preparation feedback must be owned by the upload page');

globalThis.setTimeout = originalSetTimeout;

console.info('miniapp profile avatar upload verification passed');
