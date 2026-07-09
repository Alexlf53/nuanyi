'use client';

import { ExportOutlined, SaveOutlined, SearchOutlined, UserSwitchOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, Col, Empty, Form, Input, Row, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlatformPermissionCode, platformPermissionDefinitions } from '@nuanyi/shared-kernel';
import { AdminPageShell } from '../shared/admin-page-shell';
import { ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS } from '../shared/admin-permission-facade';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';
import { adminRbacClient, adminRbacEndpoints, AdminRbacApiError, getSafeAdminRbacErrorMessage, type AdminRoleViewModel } from './admin-rbac-client';

const { Paragraph, Text } = Typography;

const permissionGroups = [
  {
    title: '菜单权限',
    codes: [
      PlatformPermissionCode.DashboardRead,
      PlatformPermissionCode.AuditRead,
      PlatformPermissionCode.LeadRead,
      PlatformPermissionCode.RiskRead,
      PlatformPermissionCode.OperationLogRead,
    ],
  },
  {
    title: '操作权限',
    codes: [
      PlatformPermissionCode.AuditReview,
      PlatformPermissionCode.LeadAssign,
      PlatformPermissionCode.LeadFollow,
      PlatformPermissionCode.ApplicationOverrideStatus,
      PlatformPermissionCode.RiskWrite,
      PlatformPermissionCode.AccountWrite,
      PlatformPermissionCode.RoleWrite,
    ],
  },
] as const;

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
        {permissionCodes.slice(0, 3).map((code) => <Tag key={code}>{platformPermissionDefinitions[code].name}</Tag>)}
        {permissionCodes.length > 3 ? <Tag>+{permissionCodes.length - 3}</Tag> : null}
      </Space>
    ),
  },
  { title: '最近调整', dataIndex: 'updatedAt' },
];

export function RolesPage() {
  const [roleRows, setRoleRows] = useState<AdminRoleViewModel[]>([]);
  const [selectedRoleKey, setSelectedRoleKey] = useState<string>('');
  const [keyword, setKeyword] = useState('');
  const [draftPermissions, setDraftPermissions] = useState<Record<string, PlatformPermissionCode[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    try {
      const rows = await adminRbacClient.list();
      setRoleRows(rows);
      setDraftPermissions(Object.fromEntries(rows.map((role) => [role.key, role.permissionCodes])));
      setSelectedRoleKey((current) => current || rows[0]?.key || '');
    } catch (error) {
      setRoleRows([]);
      messageApi.error(getSafeAdminRbacErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  const visibleRows = useMemo(() => {
    const lowered = keyword.trim().toLowerCase();
    if (!lowered) {
      return roleRows;
    }

    return roleRows.filter((row) => {
      const haystack = [row.role, row.scope, ...row.permissionCodes.map((code) => platformPermissionDefinitions[code].name)].join(' ').toLowerCase();
      return haystack.includes(lowered);
    });
  }, [keyword]);

  const selectedRole = visibleRows.find((row) => row.key === selectedRoleKey) ?? roleRows.find((row) => row.key === selectedRoleKey) ?? roleRows[0];
  if (!selectedRole) {
    return (
      <AdminPageShell>
        {contextHolder}
        <Card>
          <Empty description="暂无角色配置" />
        </Card>
      </AdminPageShell>
    );
  }
  const selectedPermissions = draftPermissions[selectedRole.key] ?? selectedRole.permissionCodes;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await adminRbacClient.save({
        roleId: selectedRole.key,
        permissionCodes: selectedPermissions,
      });
      messageApi.success('角色权限已保存');
      await loadRoles();
    } catch (error) {
      messageApi.info(
        error instanceof AdminRbacApiError
          ? error.message
          : '角色保存待 API admin.settings.roles.write 接口开放后接入。',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminPageShell>
      {contextHolder}
      <Space size={8} wrap>
        <Button icon={<ExportOutlined />}>导出配置</Button>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          loading={isSaving}
          onClick={handleSave}
        >
          保存角色
        </Button>
      </Space>
      <FilterCard>
        <Form.Item label="关键词">
          <Input
            prefix={<SearchOutlined />}
            placeholder="角色 / 权限"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </Form.Item>
        <Form.Item className="admin-filter-actions">
          <Button type="primary" icon={<SearchOutlined />} onClick={() => undefined}>
            查询
          </Button>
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
            <Card title={selectedRole.role} className="admin-fill-card">
              <Space direction="vertical" size={16} className="admin-page-stack">
                <div>
                  <Text type="secondary">范围</Text>
                  <br />
                  <Text strong>{selectedRole.scope}</Text>
                </div>
                <div>
                  <Text type="secondary">最近调整</Text>
                  <br />
                  <Text strong>{selectedRole.updatedAt}</Text>
                </div>
                {permissionGroups.map((group) => (
                  <div key={group.title}>
                    <Text strong>{group.title}</Text>
                    <div className="admin-page-stack">
                      {group.codes.map((code) => (
                        <Checkbox
                          key={code}
                          checked={selectedPermissions.includes(code)}
                          onChange={(event) => {
                            setDraftPermissions((current) => {
                              const next = new Set(current[selectedRole.key] ?? selectedRole.permissionCodes);
                              if (event.target.checked) {
                                next.add(code);
                              } else {
                                next.delete(code);
                              }
                              return { ...current, [selectedRole.key]: [...next] };
                            });
                          }}
                        >
                          <Space direction="vertical" size={0}>
                            <Text>{platformPermissionDefinitions[code].name}</Text>
                            <Text type="secondary">{platformPermissionDefinitions[code].description}</Text>
                          </Space>
                        </Checkbox>
                      ))}
                    </div>
                  </div>
                ))}
                <Paragraph type="secondary" className="admin-inline-help">
                  当前页面已接入 admin RBAC client；真实保存等待 {adminRbacEndpoints.save} 落地，权限写入仍以 {ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.roles.futureWritePermission} 为边界。
                </Paragraph>
              </Space>
            </Card>
            <InfoPanel
              title="权限检查清单"
              icon={<UserSwitchOutlined />}
              items={[
                { key: 'role-a', title: '主流程范围', detail: '当前只收口角色列表、权限查看和保存准备态，不扩用户账号或组织架构。', tag: <Tag color="blue">MVP</Tag> },
                { key: 'role-b', title: '保存边界', detail: '保存按钮只提示待接 API，不伪造成功回流。', tag: <Tag color="gold">准备态</Tag> },
                { key: 'role-c', title: '权限来源', detail: '权限名称与说明复用 shared-kernel platformPermissionDefinitions。', tag: <Tag>shared-kernel</Tag> },
              ]}
            />
          </Space>
        </Col>
      </Row>
    </AdminPageShell>
  );
}
