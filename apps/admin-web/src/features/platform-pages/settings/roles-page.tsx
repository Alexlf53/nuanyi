'use client';

import { SaveOutlined, SearchOutlined, UserSwitchOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, Col, Empty, Form, Input, Row, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminPageShell } from '../shared/admin-page-shell';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';
import { useAdminRbacVisibility } from '../shared/admin-rbac-visibility';
import {
  adminRbacClient,
  adminRbacPermissionOptions,
  adminRbacPermissionOptionsByCode,
  AdminRbacApiError,
  getAdminRbacPermissionSectionTitle,
  getSafeAdminRbacErrorMessage,
  syncAdminSessionPermissionsFromRoles,
  type AdminPermissionOption,
  type AdminRoleViewModel,
} from './admin-rbac-client';

const { Paragraph, Text } = Typography;

const permissionSections = adminRbacPermissionOptions.reduce<Array<{ title: string; permissions: AdminPermissionOption[] }>>(
  (sections, permission) => {
    const title = getAdminRbacPermissionSectionTitle(permission.type);
    const section = sections.find((item) => item.title === title);
    if (section) {
      section.permissions.push(permission);
    } else {
      sections.push({ title, permissions: [permission] });
    }
    return sections;
  },
  [],
);

const roleColumns: ColumnsType<AdminRoleViewModel> = [
  {
    title: '角色',
    dataIndex: 'role',
    render: (role, record) => (
      <Space direction="vertical" size={0}>
        <Text strong>{role}</Text>
        <Text type="secondary">{record.scope}</Text>
      </Space>
    ),
  },
  { title: '成员数', dataIndex: 'users', render: (users) => `${users} 人` },
  {
    title: '权限摘要',
    dataIndex: 'permissionCodes',
    render: (permissionCodes: PlatformPermissionCode[]) => (
      <Space wrap>
        {permissionCodes.slice(0, 3).map((code) => <Tag key={code}>{adminRbacPermissionOptionsByCode[code].name}</Tag>)}
        {permissionCodes.length > 3 ? <Tag>+{permissionCodes.length - 3}</Tag> : null}
      </Space>
    ),
  },
  { title: '最近调整', dataIndex: 'updatedAt' },
];

export function RolesPage() {
  const { canAccess, refresh } = useAdminRbacVisibility();
  const canEditRoles = canAccess(PlatformPermissionCode.RoleWrite);
  const [roleRows, setRoleRows] = useState<AdminRoleViewModel[]>([]);
  const [selectedRoleKey, setSelectedRoleKey] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<AdminRoleViewModel | null>(null);
  const [keyword, setKeyword] = useState('');
  const [draftPermissions, setDraftPermissions] = useState<Record<string, PlatformPermissionCode[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    try {
      const rows = await adminRbacClient.list();
      syncAdminSessionPermissionsFromRoles(rows);
      setRoleRows(rows);
      setDraftPermissions(Object.fromEntries(rows.map((role) => [role.key, role.permissionCodes])));
      setSelectedRoleKey((current) => rows.some((role) => role.key === current) ? current : rows[0]?.key || '');
    } catch (error) {
      setRoleRows([]);
      setSelectedRoleKey('');
      messageApi.error(getSafeAdminRbacErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  useEffect(() => {
    if (!selectedRoleKey) {
      setSelectedRole(null);
      return;
    }

    let active = true;
    setIsDetailLoading(true);
    void adminRbacClient.detail(selectedRoleKey)
      .then((detail) => {
        if (!active) {
          return;
        }
        setSelectedRole(detail);
        setDraftPermissions((current) => ({ ...current, [detail.key]: detail.permissionCodes }));
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        messageApi.error(getSafeAdminRbacErrorMessage(error, '角色权限读取失败，请稍后重试'));
      })
      .finally(() => {
        if (active) {
          setIsDetailLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [messageApi, selectedRoleKey]);

  const visibleRows = useMemo(() => {
    const lowered = keyword.trim().toLowerCase();
    if (!lowered) {
      return roleRows;
    }

    return roleRows.filter((row) => {
      const haystack = [row.role, row.scope, ...row.permissionCodes.map((code) => adminRbacPermissionOptionsByCode[code].name)].join(' ').toLowerCase();
      return haystack.includes(lowered);
    });
  }, [keyword, roleRows]);

  const selectedRoleSummary = visibleRows.find((row) => row.key === selectedRoleKey) ?? roleRows.find((row) => row.key === selectedRoleKey) ?? roleRows[0];
  const activeRole = selectedRole?.key === selectedRoleSummary?.key ? selectedRole : selectedRoleSummary;

  if (!activeRole) {
    return (
      <AdminPageShell>
        {contextHolder}
        <Card>
          <Empty description="暂无角色配置" />
        </Card>
      </AdminPageShell>
    );
  }
  const selectedPermissions = draftPermissions[activeRole.key] ?? activeRole.permissionCodes;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const refreshedRole = await adminRbacClient.save({
        roleId: activeRole.key,
        permissionCodes: selectedPermissions,
      });
      setSelectedRole(refreshedRole);
      setRoleRows((current) => {
        const nextRows = current.map((role) => role.key === refreshedRole.key ? refreshedRole : role);
        syncAdminSessionPermissionsFromRoles(nextRows);
        return nextRows;
      });
      setDraftPermissions((current) => ({ ...current, [refreshedRole.key]: [...refreshedRole.permissionCodes] }));
      setSelectedRoleKey(refreshedRole.key);
      await refresh();
      messageApi.success('角色权限已保存');
    } catch (error) {
      messageApi.error(
        error instanceof AdminRbacApiError
          ? error.message
          : '角色保存失败，请稍后重试',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminPageShell>
      {contextHolder}
      {canEditRoles ? (
        <Space size={8} wrap>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isSaving}
            onClick={handleSave}
          >
            保存角色
          </Button>
        </Space>
      ) : null}
      <FilterCard>
        <Form.Item label="关键词">
          <Input
            prefix={<SearchOutlined />}
            placeholder="角色 / 权限"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={15}>
            <Card title="角色列表" className="admin-fill-card">
            <Table
              columns={[
                ...roleColumns,
                {
                  title: '操作',
                  key: 'action',
                  render: (_, row) => (
                    <Button type="link" onClick={() => setSelectedRoleKey(row.key)}>
                      查看权限
                    </Button>
                  ),
                },
              ]}
              dataSource={visibleRows}
              loading={isLoading}
              locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无角色配置" /> }}
              pagination={false}
              rowKey="key"
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} xl={9}>
          <Space direction="vertical" size={16} className="admin-page-stack">
            <Card title={activeRole.role} className="admin-fill-card" loading={isDetailLoading}>
              <Space direction="vertical" size={16} className="admin-page-stack">
                <div>
                  <Text type="secondary">范围</Text>
                  <br />
                  <Text strong>{activeRole.scope}</Text>
                </div>
                <div>
                  <Text type="secondary">最近调整</Text>
                  <br />
                  <Text strong>{activeRole.updatedAt}</Text>
                </div>
                {permissionSections.map((section) => (
                  <div key={section.title}>
                    <Text strong>{section.title}</Text>
                    <div className="admin-page-stack">
                      {section.permissions.map((permission) => (
                        <Checkbox
                          key={permission.code}
                          checked={selectedPermissions.includes(permission.code)}
                          disabled={!canEditRoles || isDetailLoading}
                          onChange={(event) => {
                            setDraftPermissions((current) => {
                              const next = new Set(current[activeRole.key] ?? activeRole.permissionCodes);
                              if (event.target.checked) {
                                next.add(permission.code);
                              } else {
                                next.delete(permission.code);
                              }
                              return { ...current, [activeRole.key]: [...next] };
                            });
                          }}
                        >
                          <Space direction="vertical" size={0}>
                            <Text>{permission.name}</Text>
                            <Text type="secondary">{permission.description}</Text>
                          </Space>
                        </Checkbox>
                      ))}
                    </div>
                  </div>
                ))}
                <Paragraph type="secondary" className="admin-inline-help">
                  勾选后可直接保存当前角色权限。
                </Paragraph>
              </Space>
            </Card>
            <InfoPanel
              title="权限检查清单"
              icon={<UserSwitchOutlined />}
              items={[
                { key: 'role-a', title: '主流程范围', detail: '支持角色列表、权限查看和保存。', tag: <Tag color="blue">权限</Tag> },
                { key: 'role-b', title: '保存边界', detail: '保存后会刷新当前角色信息。', tag: <Tag color="gold">刷新</Tag> },
                { key: 'role-c', title: '权限来源', detail: '权限名称与说明使用统一权限定义。', tag: <Tag>统一定义</Tag> },
              ]}
            />
          </Space>
        </Col>
      </Row>
    </AdminPageShell>
  );
}
