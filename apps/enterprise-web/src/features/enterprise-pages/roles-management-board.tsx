'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AuditOutlined,
  CheckCircleOutlined,
  FileSearchOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Typography,
  message,
  type TableProps,
} from 'antd';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { PageSection } from './page-section';
import { EnterpriseAccessRecoveryActions } from '../enterprise-shell/access-recovery-actions';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';
import {
  getEnterpriseAccountLoadErrorMessage,
  getEnterprisePermissionOptions,
  getEnterpriseRbacSession,
  getEnterpriseRoles,
  getEnterpriseRoleSaveErrorMessage,
  saveEnterpriseRole,
  type EnterpriseRoleRecord,
} from './enterprise-rbac-client';
import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';

interface RoleRow {
  key: string;
  name: string;
  roleCode: string;
  users: number;
  permissions: EnterprisePermissionCode[];
  status: string;
  updatedAt: string;
  menuScope: string;
  dataScope: string;
}

const roleStatusColorMap: Record<string, string> = {
  启用: 'success',
  停用: 'default',
};

export function RolesManagementBoard() {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [editingRoleId, setEditingRoleId] = useState<string>();
  const [permissionValues, setPermissionValues] = useState<EnterprisePermissionCode[]>([]);
  const [settingsActionPermission, setSettingsActionPermission] = useState(
    () => resolveEnterpriseSettingsActionPermission({ permissions: [] }),
  );
  const permissionOptions = useMemo(() => getEnterprisePermissionOptions(), []);
  const roleSummaries = useMemo(() => [
    { title: '角色总数', value: roles.length, suffix: '个', icon: <SettingOutlined /> },
    { title: '已分配账号', value: roles.reduce((total, role) => total + role.users, 0), suffix: '个', icon: <TeamOutlined /> },
    { title: '菜单权限组', value: new Set(roles.flatMap((role) => role.permissions)).size, suffix: '组', icon: <SafetyCertificateOutlined /> },
    { title: '停用角色', value: roles.filter((role) => role.status === '停用').length, suffix: '项', icon: <AuditOutlined /> },
  ], [roles]);

  useEffect(() => {
    setSettingsActionPermission(resolveEnterpriseSettingsActionPermission({
      permissions: getEnterpriseRbacSession().permissions,
    }));
    void loadRoles();
  }, []);

  async function loadRoles() {
    setLoading(true);
    setError(undefined);
    try {
      const items = await getEnterpriseRoles(getEnterpriseRbacSession());
      setRoles(items.map(toRoleRow));
    } catch (caught) {
      setRoles([]);
      setError(getEnterpriseAccountLoadErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveRole() {
    const role = roles.find((item) => item.key === editingRoleId);
    if (!role) {
      return;
    }
    setSaving(true);
    try {
      await saveEnterpriseRole({
        roleId: role.key,
        roleCode: role.roleCode,
        roleName: role.name,
        permissions: permissionValues,
        status: role.status === '停用' ? 'disabled' : 'enabled',
      }, getEnterpriseRbacSession());
      await loadRoles();
      setEditingRoleId(undefined);
      messageApi.success('角色权限已保存。');
    } catch (caught) {
      messageApi.error(getEnterpriseRoleSaveErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  const roleColumns: TableProps<RoleRow>['columns'] = [
    {
      title: '角色',
      dataIndex: 'name',
      key: 'name',
      width: 168,
      render: (name: string, row: RoleRow) => (
        <Space orientation="vertical" size={2}>
          <Typography.Text strong>{name}</Typography.Text>
          <Typography.Text type="secondary">{row.users} 个账号</Typography.Text>
        </Space>
      ),
    },
    {
      title: '权限摘要',
      dataIndex: 'permissions',
      key: 'permissions',
      width: 320,
      render: (permissions: EnterprisePermissionCode[]) => permissions.length ? permissions.slice(0, 3).map((code) => (
        <Tag key={code}>{permissionOptions.find((item) => item.value === code)?.label ?? code}</Tag>
      )) : '未配置权限',
    },
    {
      title: '数据范围',
      dataIndex: 'dataScope',
      key: 'dataScope',
      width: 160,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 112,
      render: (status: string) => <Tag color={roleStatusColorMap[status]}>{status}</Tag>,
    },
    { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 168 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 148,
      render: (_, row) => (
        <Button
          type="link"
          disabled={!settingsActionPermission.enabled}
          onClick={() => {
            setEditingRoleId(row.key);
            setPermissionValues(row.permissions);
          }}
        >
          编辑权限
        </Button>
      ),
    },
  ];

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      <PageSection
        title="角色管理"
        description="维护企业端角色与权限配置，保存后会回到最新角色结果。"
        primaryAction={{ label: '刷新角色', icon: <ReloadOutlined /> }}
        secondaryAction={{ label: '权限预览', icon: <FileSearchOutlined /> }}
      />

      <Row gutter={[16, 16]}>
        {roleSummaries.map((item) => (
          <Col key={item.title} xs={24} md={12} xl={6}>
            <Card>
              <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={item.icon} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={18}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <EnterpriseSearchCard>
                  <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
                    <Form.Item label="角色关键词">
                      <Input placeholder="搜索角色名称或权限范围" allowClear />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
                    <Form.Item label="角色状态">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'enabled', label: '启用' },
                          { value: 'disabled', label: '停用' },
                          { value: 'draft', label: '草稿' },
                        ]}
                      />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
                    <Form.Item label="数据范围">
                      <Select
                        placeholder="全部范围"
                        allowClear
                        options={[
                          { value: 'company', label: '企业全部数据' },
                          { value: 'department', label: '部门职位' },
                          { value: 'self', label: '本人负责职位' },
                          { value: 'assigned', label: '指定职位' },
                        ]}
                      />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
                    <Form.Item label=" ">
                      <Space>
                        <Button type="primary" icon={<FileSearchOutlined />}>
                          查询
                        </Button>
                        <Button icon={<ReloadOutlined />}>重置</Button>
                      </Space>
                    </Form.Item>
                  </div>
            </EnterpriseSearchCard>

            <Card title="角色列表">
              {error ? (
                <Space orientation="vertical" size={8} style={{ marginBottom: 16 }}>
                  <Typography.Text type="danger">{error}</Typography.Text>
                  <EnterpriseAccessRecoveryActions />
                </Space>
              ) : null}
              <Space style={{ marginBottom: 16 }}>
                <Button icon={<ReloadOutlined />} onClick={() => void loadRoles()}>
                  刷新角色
                </Button>
              </Space>
              <Table
                rowKey="key"
                columns={roleColumns}
                dataSource={roles}
                loading={loading}
                pagination={{ pageSize: 5, showSizeChanger: false }}
                scroll={{ x: 980 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={6}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="权限复核">
              <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                <Flex justify="space-between">
                  <Typography.Text>草稿角色</Typography.Text>
                  <Badge count={1} color="blue" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>待复核变更</Typography.Text>
                  <Badge count={1} color="orange" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>停用角色</Typography.Text>
                  <Badge count={1} />
                </Flex>
              </Space>
            </Card>

            <Card title="最近操作">
              <Timeline
                items={[
                  { color: 'green', icon: <CheckCircleOutlined />, content: '角色权限保存后会自动刷新回显。' },
                  { color: 'blue', icon: <SafetyCertificateOutlined />, content: '角色权限文案继续复用 shared-kernel。' },
                  { color: 'orange', icon: <LockOutlined />, content: '账号启停与重置密码仍按后续 API 能力推进。' },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>
      <Card title="权限编辑">
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Typography.Text>
            {editingRoleId ? `当前编辑：${roles.find((item) => item.key === editingRoleId)?.name ?? ''}` : '请选择一个角色进行权限编辑。'}
          </Typography.Text>
          <Select
            mode="multiple"
            value={permissionValues}
            options={permissionOptions.map((item) => ({ value: item.value, label: item.label }))}
            placeholder="请选择角色权限"
            onChange={(values) => setPermissionValues(values)}
            disabled={!editingRoleId}
          />
          <Space>
            <Button type="primary" loading={saving} disabled={!editingRoleId || !settingsActionPermission.enabled} onClick={() => void handleSaveRole()}>
              保存权限
            </Button>
            <Button
              disabled={!editingRoleId}
              onClick={() => {
                setEditingRoleId(undefined);
                setPermissionValues([]);
              }}
            >
              取消
            </Button>
          </Space>
        </Space>
      </Card>
    </Space>
  );
}

function toRoleRow(role: EnterpriseRoleRecord): RoleRow {
  return {
    key: role.roleId,
    roleCode: role.roleCode,
    name: role.roleName,
    users: role.memberCount ?? 0,
    permissions: role.permissions,
    status: role.status === 'disabled' ? '停用' : '启用',
    updatedAt: role.updatedAt ?? '刚刚更新',
    menuScope: role.menuScopeLabel ?? '按权限码配置',
    dataScope: role.dataScopeLabel ?? '按企业账号范围',
  };
}
