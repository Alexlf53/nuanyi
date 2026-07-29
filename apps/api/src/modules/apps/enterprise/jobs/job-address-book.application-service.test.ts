import assert from 'node:assert/strict';
import test from 'node:test';

import { EnterpriseJobAddressBookApplicationService } from './job-address-book.application-service';

test('lists the company registered address as a read-only first item', async () => {
  const service = new EnterpriseJobAddressBookApplicationService(
    {
      companyJobAddress: {
        findMany: async () => [{
          id: 'custom-address',
          companyId: 'company-1',
          label: '园区办公点',
          province: '浙江省',
          city: '杭州市',
          district: '滨江区',
          address: '江南大道 88 号',
        }],
      },
    } as never,
    { fromRequestContext: () => ({ companyId: 'company-1' }) } as never,
    {
      getCompanyProfile: async () => ({
        company: { registeredAddress: '浙江省杭州市西湖区文三路 90 号' },
      }),
    } as never,
  );

  const result = await service.list({} as never);

  assert.deepEqual(result.items, [
    {
      id: 'company-registered-address',
      label: '公司注册地址',
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      address: '文三路 90 号',
      isRegisteredAddress: true,
    },
    {
      id: 'custom-address',
      label: '园区办公点',
      province: '浙江省',
      city: '杭州市',
      district: '滨江区',
      address: '江南大道 88 号',
      isRegisteredAddress: false,
    },
  ]);
});

test('persists custom job addresses within the current company only', async () => {
  type StoredAddress = {
    id: string;
    companyId: string;
    label: string;
    province: string;
    city: string;
    district: string;
    address: string;
  };
  const addresses = new Map<string, StoredAddress>();
  let id = 0;
  const service = new EnterpriseJobAddressBookApplicationService(
    {
      companyJobAddress: {
        create: async ({ data }: { data: Omit<StoredAddress, 'id'> }) => {
          const saved = { ...data, id: `address-${++id}` };
          addresses.set(saved.id, saved);
          return saved;
        },
        findMany: async ({ where }: { where: { companyId: string } }) => (
          [...addresses.values()].filter((address) => address.companyId === where.companyId)
        ),
        findFirst: async ({ where }: { where: { id: string; companyId: string } }) => {
          const address = addresses.get(where.id);
          return address?.companyId === where.companyId ? address : null;
        },
        update: async ({ where, data }: { where: { id: string }; data: Partial<StoredAddress> }) => {
          const saved = { ...addresses.get(where.id)!, ...data };
          addresses.set(saved.id, saved);
          return saved;
        },
        delete: async ({ where }: { where: { id: string } }) => {
          addresses.delete(where.id);
        },
      },
    } as never,
    { fromRequestContext: (requestContext: { companyId: string }) => requestContext } as never,
    { getCompanyProfile: async () => null } as never,
  );
  const values = {
    label: '园区办公点',
    regionPath: ['浙江省', '杭州市', '滨江区'],
    address: '江南大道 88 号',
  };

  const companyOneContext = { companyId: 'company-1' } as never;
  const created = await service.create(companyOneContext, values);
  assert.equal(created.id, 'address-1');
  assert.equal(created.isRegisteredAddress, false);
  assert.deepEqual(await service.list(companyOneContext), { items: [created] });

  const updated = await service.update(created.id, companyOneContext, {
    ...values,
    label: '新园区办公点',
  });
  assert.equal(updated.label, '新园区办公点');

  await assert.rejects(
    service.update(created.id, { companyId: 'company-2' } as never, values),
    /工作地址不存在/,
  );

  await service.delete(created.id, companyOneContext);
  await assert.rejects(
    service.delete(created.id, companyOneContext),
    /工作地址不存在/,
  );
});
