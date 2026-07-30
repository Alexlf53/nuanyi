import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  CompanyAuthStatus,
  type EnterpriseSession,
  enterpriseAdminPermissions,
  enterpriseHrPermissions,
} from '@nuanyi/shared-kernel';

import {
  buildEnterpriseBreadcrumbItems,
  getActiveNavigationLeafItem,
  getVisibleNavigationItems,
  type EnterpriseNavigationItem,
} from '../enterprise-navigation';

function createSession(
  role: EnterpriseRoleCode,
  permissions: EnterprisePermissionCode[],
): EnterpriseSession {
  return {
    account: {
      id: `account-${role}`,
      name: role === EnterpriseRoleCode.Admin ? '企业管理员' : '企业 HR',
      phone: role === EnterpriseRoleCode.Admin ? '13800000000' : '13900000000',
    },
    company: {
      id: 'company-1',
      name: '暖益科技有限公司',
      shortName: '暖益科技',
      authStatus: CompanyAuthStatus.Approved,
    },
    roles: [role],
    permissions,
    dataScope: role === EnterpriseRoleCode.Admin ? EnterpriseDataScope.Company : EnterpriseDataScope.Self,
  };
}

describe('enterprise navigation permissions', () => {
  it('shows account and role management to enterprise admins', () => {
    const items = getVisibleNavigationItems(
      createSession(EnterpriseRoleCode.Admin, [...enterpriseAdminPermissions]),
    );

    assert.equal(hasNavigationHref(items, '/settings/accounts'), true);
    assert.equal(hasNavigationHref(items, '/settings/roles'), true);
  });

  it('hides account and role management from enterprise HR users', () => {
    const items = getVisibleNavigationItems(
      createSession(EnterpriseRoleCode.Hr, [...enterpriseHrPermissions]),
    );

    assert.equal(hasNavigationHref(items, '/settings/accounts'), false);
    assert.equal(hasNavigationHref(items, '/settings/roles'), false);
    assert.equal(hasNavigationHref(items, '/jobs'), true);
    assert.equal(hasNavigationHref(items, '/applications'), true);
    assert.equal(hasNavigationHref(items, '/candidates'), true);
    assert.equal(hasNavigationHref(items, '/candidates/by-job'), true);
  });

  it('uses the accepted company and talent menu labels', () => {
    const items = getVisibleNavigationItems(
      createSession(EnterpriseRoleCode.Admin, [...enterpriseAdminPermissions]),
    );

    assert.deepEqual(findNavigationLabels(items, '/company-management'), ['公司认证', '公司主页']);
    assert.deepEqual(findNavigationLabels(items, '/talent-search'), ['全量人才搜索', '职位人才推荐']);
  });

  it('builds full clickable breadcrumbs for core enterprise pages', () => {
    const session = createSession(EnterpriseRoleCode.Admin, [...enterpriseAdminPermissions]);

    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/jobs/new'), '发布职位').map(toBreadcrumbSnapshot),
      [
        '职位管理->/jobs',
        '职位列表->/jobs',
        '发布职位',
      ],
    );
    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/jobs/mock-job-001/edit'), '编辑职位').map(toBreadcrumbSnapshot),
      [
        '职位管理->/jobs',
        '职位列表->/jobs',
        '编辑职位',
      ],
    );
    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/applications')).map(toBreadcrumbSnapshot),
      [
        '职位管理->/jobs',
        '收到的简历',
      ],
    );
    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/interviews')).map(toBreadcrumbSnapshot),
      [
        '面试管理->/interviews',
        '面试邀请',
      ],
    );
    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/candidates/by-job'), '职位人才推荐').map(toBreadcrumbSnapshot),
      [
        '人才银行->/candidates',
        '职位人才推荐',
      ],
    );
    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/company')).map(toBreadcrumbSnapshot),
      [
        '公司信息->/company/profile',
        '公司主页',
      ],
    );
    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/company/profile'), '公司基本信息').map(toBreadcrumbSnapshot),
      [
        '公司信息->/company/profile',
        '公司认证->/company/profile',
        '公司基本信息',
      ],
    );
    assert.deepEqual(
      buildEnterpriseBreadcrumbItems(getActiveNavigationLeafItem(session, '/settings/accounts')).map(toBreadcrumbSnapshot),
      [
        '账号管理->/settings/accounts',
        '账号列表',
      ],
    );
  });
});

function hasNavigationHref(items: EnterpriseNavigationItem[], href: string): boolean {
  return items.some((item) => item.href === href || hasNavigationHref(item.children ?? [], href));
}

function findNavigationLabels(items: EnterpriseNavigationItem[], key: string): string[] {
  const item = items.find((candidate) => candidate.key === key);
  return item?.children?.map((child) => child.label) ?? [];
}

function toBreadcrumbSnapshot(item: { label: string; href?: string }): string {
  return item.href ? `${item.label}->${item.href}` : item.label;
}
