import { NextResponse } from 'next/server';

function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? 'http://127.0.0.1:3001';

  return baseUrl.endsWith('/api/v1') ? baseUrl.slice(0, -'/api/v1'.length) : baseUrl;
}

function safeMaterialAccessError(status = 502) {
  return new NextResponse('材料暂时无法打开，请稍后重试', {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
    },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ materialId: string }> },
) {
  const { materialId } = await params;
  const normalizedMaterialId = materialId.trim();

  if (!normalizedMaterialId) {
    return safeMaterialAccessError(400);
  }

  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return safeMaterialAccessError(401);
  }

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/materials/${encodeURIComponent(normalizedMaterialId)}/admin`,
      {
        headers: { authorization },
        redirect: 'follow',
      },
    );

    if (!response.ok || !response.body) {
      return safeMaterialAccessError(response.status >= 400 ? response.status : 502);
    }

    const headers = new Headers();
    const contentType = response.headers.get('content-type');
    const contentDisposition = response.headers.get('content-disposition');
    if (contentType) headers.set('content-type', contentType);
    if (contentDisposition) headers.set('content-disposition', contentDisposition);
    return new NextResponse(response.body, { status: 200, headers });
  } catch {
    return safeMaterialAccessError();
  }
}
