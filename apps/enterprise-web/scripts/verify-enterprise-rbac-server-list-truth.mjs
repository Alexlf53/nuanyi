import { readFileSync } from 'node:fs';

const client = readFileSync(new URL('../src/features/enterprise-pages/enterprise-rbac-client.ts', import.meta.url), 'utf8');
const accounts = readFileSync(new URL('../src/features/enterprise-pages/accounts-management-board.tsx', import.meta.url), 'utf8');
const roles = readFileSync(new URL('../src/features/enterprise-pages/roles-management-board.tsx', import.meta.url), 'utf8');

const required = [
  ['账号 client 透传 keyword/status/page/pageSize', client.includes("params.set('pageSize', String(query.pageSize))") && client.includes("params.set('status', query.status)")],
  ['账号页消费服务端 pagination', accounts.includes('setPageInfo(result.pagination)')],
  ['账号页使用请求竞态保护', accounts.includes('useEnterpriseListRequestSequence')],
  ['角色页透传 keyword/page/pageSize', client.includes('function buildEnterpriseRoleListPath')],
  ['角色页消费服务端 pagination', roles.includes('setPageInfo(result.pagination)')],
  ['角色页使用请求竞态保护', roles.includes('useEnterpriseListRequestSequence')],
  ['账号页没有浏览器筛选', !accounts.includes('applyAccountFilters') && !accounts.includes('.filter(')],
  ['角色页没有本地状态列', !roles.includes("title: '状态'") && !roles.includes('roleStatusColorMap')],
  ['角色页没有本地账号统计', !roles.includes(' 个账号')],
];

const failures = required.filter(([, passed]) => !passed).map(([name]) => name);
if (failures.length > 0) {
  throw new Error(`企业 RBAC 服务端列表真源 guard 失败：${failures.join('；')}`);
}

console.log('企业 RBAC 服务端列表真源 guard 通过');
