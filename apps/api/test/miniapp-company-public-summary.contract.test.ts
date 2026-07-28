import assert from 'node:assert/strict';

import { MiniappCompanyPublicSummaryApplicationService } from '../src/modules/apps/miniapp/company-detail/company-public-summary.application-service';

async function main() {
  let query: unknown;
  const service = new MiniappCompanyPublicSummaryApplicationService({
    companyOnboardingAuditTask: {
      async findMany(input: unknown) {
        query = input;
        return [{
          companyId: 'company-1',
          companyName: '暖益科技有限公司',
          companySize: '100-500人',
          industry: '互联网/软件/信息技术',
          logoFileId: null,
        }];
      },
    },
    file: {
      async findMany() {
        return [];
      },
    },
  } as never);

  const summaries = await service.listByCompanyIds(['company-1']);

  assert.deepEqual((query as { where: unknown }).where, {
    companyId: { in: ['company-1'] },
    status: 'approved',
  });
  assert.deepEqual(summaries.get('company-1'), {
    companyId: 'company-1',
    companyName: '暖益科技有限公司',
    companyScale: '100-500人',
    companyIndustry: '互联网/软件/信息技术',
  });
}

void main().then(() => console.log('miniapp company public summary contract passed'));
