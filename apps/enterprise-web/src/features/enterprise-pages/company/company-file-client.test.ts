import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, describe, it } from 'node:test';

let server: ReturnType<typeof createServer>;
const previousApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

before(async () => {
  server = createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    assert.equal(request.method, 'POST');
    assert.equal(request.headers['x-upload-token'], 'upload-token-1');
    assert.equal(request.headers['content-type'], 'image/png');
    assert.deepEqual(Buffer.concat(chunks), Buffer.from([137, 80, 78, 71]));
    response.writeHead(201, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ success: true, data: {} }));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Company upload test server did not start.');
  }
  process.env.NEXT_PUBLIC_API_BASE_URL = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if (previousApiBaseUrl === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
  else process.env.NEXT_PUBLIC_API_BASE_URL = previousApiBaseUrl;
});

describe('company file upload client', () => {
  it('uploads prepared company image bytes before returning the file reference', async () => {
    const { uploadPreparedCompanyFile } = await import('./company-file-client');
    const prepared = {
      fileId: 'file-1',
      fileName: 'logo.png',
      fileUrl: '/materials/dev/company-1/logo.png',
      mimeType: 'image/png',
      fileSize: 4,
      uploadToken: 'upload-token-1',
      uploadMethod: 'POST' as const,
      uploadUrl: '/materials/uploads/dev/company-1/logo.png',
      headers: { 'x-upload-token': 'upload-token-1' },
      maxFileSizeBytes: 10 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    };

    const uploaded = await uploadPreparedCompanyFile(
      prepared,
      new File([new Uint8Array([137, 80, 78, 71])], 'logo.png', { type: 'image/png' }),
    );

    assert.equal(uploaded.fileId, prepared.fileId);
  });
});
