const apiBaseUrl = (process.env.ADMIN_AUDIT_MATERIAL_API_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/u, '');
const adminToken = process.env.ADMIN_AUDIT_MATERIAL_TOKEN;

if (!adminToken) {
  throw new Error('ADMIN_AUDIT_MATERIAL_TOKEN is required for controlled company audit material readback.');
}

type FileReadDto = {
  fileId: string;
};

type CompanyAuditDetailDto = {
  company?: {
    logoFile?: FileReadDto;
    businessLicenseFile?: FileReadDto;
  };
};

type CompanyAuditListItemDto = {
  auditTaskId: string;
};

async function readJson<T>(path: string) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const payload = await response.json() as { success?: boolean; data?: T };

  if (!response.ok || payload.success !== true || !payload.data) {
    throw new Error(`Controlled material readback failed: GET ${path} returned HTTP ${response.status}`);
  }

  return payload.data;
}

async function main() {
  const list = await readJson<{ items: CompanyAuditListItemDto[] }>(
    '/api/v1/admin/audit-tasks?auditType=company_onboarding&page=1&pageSize=50',
  );

  for (const item of list.items) {
    const detail = await readJson<CompanyAuditDetailDto>(
      `/api/v1/admin/audit-tasks/${encodeURIComponent(item.auditTaskId)}`,
    );
    const logoFile = detail.company?.logoFile;
    const businessLicenseFile = detail.company?.businessLicenseFile;

    if (!logoFile || !businessLicenseFile) {
      continue;
    }

    for (const material of [logoFile, businessLicenseFile]) {
      const controlledPath = `/api/v1/materials/${encodeURIComponent(material.fileId)}/admin`;
      const response = await fetch(`${apiBaseUrl}${controlledPath}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const contentType = response.headers.get('content-type') ?? '';

      if (!response.ok || !contentType.startsWith('image/')) {
        throw new Error(`Controlled material preview failed: GET ${controlledPath} returned HTTP ${response.status} (${contentType || 'no content type'})`);
      }

      const deniedResponse = await fetch(`${apiBaseUrl}${controlledPath}`);
      if (deniedResponse.status !== 401) {
        throw new Error(`Controlled material access must reject an anonymous request: GET ${controlledPath} returned HTTP ${deniedResponse.status}`);
      }
    }

    console.log(`company audit controlled material readback passed: ${item.auditTaskId}`);
    return;
  }

  throw new Error('No company audit detail with both logo and business license materials is available for readback.');
}

void main();
