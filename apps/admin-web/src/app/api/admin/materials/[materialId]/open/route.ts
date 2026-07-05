import { NextResponse } from 'next/server';

const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';
const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';

function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? 'http://127.0.0.1:3001';

  return baseUrl.endsWith('/api/v1') ? baseUrl.slice(0, -'/api/v1'.length) : baseUrl;
}

function getAdminSessionAccountId() {
  return process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? DEMO_ADMIN_SESSION_ACCOUNT_ID;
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
  _request: Request,
  { params }: { params: Promise<{ materialId: string }> },
) {
  const { materialId } = await params;
  const normalizedMaterialId = materialId.trim();

  if (!normalizedMaterialId) {
    return safeMaterialAccessError(400);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/v1/materials/${encodeURIComponent(normalizedMaterialId)}/admin`,
    {
      headers: {
        [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
      },
      redirect: 'manual',
    },
  );
  const redirectLocation = response.headers.get('location');

  if (!redirectLocation || (response.status !== 302 && response.status !== 301 && response.status !== 303)) {
    return safeMaterialAccessError(response.ok ? 502 : response.status);
  }

  return NextResponse.redirect(redirectLocation, response.status);
}
