import assert from 'node:assert/strict';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { MiniappResumeApplicationService } from '../src/modules/apps/miniapp/resume/resume.application-service';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

function createService() {
  return new MiniappResumeApplicationService(
    new ResumeLeadDomainService(
      new ResumeLeadRepository(),
      null,
      null,
      new InProcessAuditLogWriter(),
    ),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
  );
}

async function runMiniappExpectationAddressContract() {
  const service = createService();
  const scope = { userId: 'user-demo-1' };

  const listed = service.listJobExpectations(scope);
  assert.equal(listed.items.length >= 1, true);
  assert.equal(listed.items.filter((item) => item.isCurrent).length, 1);

  const created = await service.createJobExpectation(scope, {
    title: '数据标注',
    cities: ['宁波市'],
  });
  assert.equal(created.items.length, 2);

  const currentId = created.items[1]?.expectationId ?? '';
  const switched = await service.setCurrentJobExpectation(scope, currentId);
  assert.equal(switched.items[0]?.expectationId, currentId);
  assert.equal(switched.items.filter((item) => item.isCurrent).length, 1);

  const savedAddress = await service.saveCurrentAddress(scope, {
    address: '杭州市西湖区文三路 90 号',
    longitude: 120.111111,
    latitude: 30.222222,
  });
  assert.equal(savedAddress.address, '杭州市西湖区文三路 90 号');
  assert.equal(service.getCurrentAddress(scope).longitude, 120.111111);
}

void runMiniappExpectationAddressContract().then(() => {
  console.log('miniapp expectation address contract passed');
});
