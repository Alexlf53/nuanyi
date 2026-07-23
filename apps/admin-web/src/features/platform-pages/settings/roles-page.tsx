'use client';

import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined, StopOutlined, UserSwitchOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Checkbox, Col, Empty, Form, Input, Modal, Popconfirm, Row, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminCardLoadingSkeleton, AdminInlineLoadingState } from '../shared/admin-loading-state';
import { AdminPageShell } from '../shared/admin-page-shell';
import { ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS } from '../shared/admin-permission-facade';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';
import { useAdminRbacVisibility } from '../shared/admin-rbac-visibility';
import {
  adminRbacClient,
  adminRbacPermissionOptions,
  adminRbacPermissionOptionsByCode,
  getAdminRbacPermissionSectionTitle,
  getSafeAdminRbacErrorMessage,
  type AdminRoleCreatePayload,
  type AdminRoleSavePayload,
  type AdminPermissionOption,
  type AdminRoleViewModel,
} from './admin-rbac-client';

const { Paragraph, Text } = Typography;

type AdminRoleEditFormValues = Omit<AdminRoleSavePayload, 'roleId'>;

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
  const [createForm] = Form.useForm<AdminRoleCreatePayload>();
  const [editForm] = Form.useForm<AdminRoleEditFormValues>();
  const { canAccess, refresh } = useAdminRbacVisibility();
  const canEditRoles = canAccess(PlatformPermissionCode.RoleWrite);
  const [roleRows, setRoleRows] = useState<AdminRoleViewModel[]>([]);
  const [selectedRoleKey, setSelectedRoleKey] = useState<string>('');
  const [keyword, setKeyword] = useState('');
  const [draftPermissions, setDraftPermissions] = useState<Record<string, PlatformPermissionCode[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRoleViewModel | null>(null);
  const [editingRoleKey, setEditingRoleKey] = useState('');
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingRoleActionKey, setPendingRoleActionKey] = useState<string>('');
  const [messageApi, contextHolder] = message.useMessage();

  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    try {
      const rows = await adminRbacClient.list();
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
    const timer = window.setTimeout(() => void loadRoles(), 0);
    return () => window.clearTimeout(timer);
  }, [loadRoles]);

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

  const selectedRole = visibleRows.find((row) => row.key === selectedRoleKey) ?? roleRows.find((row) => row.key === selectedRoleKey) ?? roleRows[0] ?? null;
  const selectedPermissions = selectedRole ? (draftPermissions[selectedRole.key] ?? selectedRole.permissionCodes) : [];

  const loadEditingRole = useCallback(async (roleKey: string) => {
    setIsEditLoading(true);
    setEditError(null);
    try {
      const currentRole = await adminRbacClient.detail(roleKey);
      setEditingRole(currentRole);
      editForm.setFieldsValue({
        roleName: currentRole.role,
        scopeLabel: currentRole.scopeLabel,
        permissionCodes: currentRole.permissionCodes,
      });
    } catch (error) {
      setEditError(getSafeAdminRbacErrorMessage(error, '角色详情加载失败，请稍后重试'));
    } finally {
      setIsEditLoading(false);
    }
  }, [editForm]);

  const handleOpenEdit = (role: AdminRoleViewModel) => {
    setSelectedRoleKey(role.key);
    setEditingRoleKey(role.key);
    setEditingRole(null);
    setEditError(null);
    editForm.resetFields();
    setIsEditModalOpen(true);
    void loadEditingRole(role.key);
  };

  const handleEditSave = async () => {
    if (!editingRole || isEditLoading) {
      return;
    }

    const values = await editForm.validateFields();
    setIsSaving(true);
    try {
      const refreshedRole = await adminRbacClient.save({
        roleId: editingRole.key,
        roleName: values.roleName.trim(),
        scopeLabel: values.scopeLabel?.trim() || undefined,
        permissionCodes: values.permissionCodes,
      });
      setRoleRows((current) => current.map((role) => role.key === refreshedRole.key ? refreshedRole : role));
      setDraftPermissions((current) => ({ ...current, [refreshedRole.key]: refreshedRole.permissionCodes }));
      setSelectedRoleKey(refreshedRole.key);
      setEditingRole(refreshedRole);
      setIsEditModalOpen(false);
      editForm.resetFields();
      await refresh();
      messageApi.success('角色资料已保存');
    } catch (error) {
      messageApi.error(getSafeAdminRbacErrorMessage(error, '角色保存失败，请稍后重试'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreate = async () => {
    const values = await createForm.validateFields();
    setIsCreating(true);
    try {
      const createdRole = await adminRbacClient.create({
        roleId: values.roleId.trim(),
        roleName: values.roleName.trim(),
        scopeLabel: values.scopeLabel?.trim() || undefined,
        permissionCodes: [],
      });
      setRoleRows((current) => [createdRole, ...current]);
      setDraftPermissions((current) => ({ ...current, [createdRole.key]: createdRole.permissionCodes }));
      setSelectedRoleKey(createdRole.key);
      setIsCreateModalOpen(false);
      createForm.resetFields();
      messageApi.success('角色已创建');
    } catch (error) {
      messageApi.error(getSafeAdminRbacErrorMessage(error, '角色创建失败，请稍后重试'));
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateRoleStatus = async (role: AdminRoleViewModel, roleStatus: 'active' | 'disabled') => {
    setPendingRoleActionKey(role.key);
    try {
      const updatedRole = await adminRbacClient.updateStatus(role.key, roleStatus);
      setRoleRows((current) => current.map((item) => item.key === updatedRole.key ? updatedRole : item));
      setDraftPermissions((current) => ({ ...current, [updatedRole.key]: updatedRole.permissionCodes }));
      if (selectedRoleKey === updatedRole.key) {
        setSelectedRoleKey(updatedRole.key);
      }
      messageApi.success(roleStatus === 'disabled' ? '角色已停用' : '角色已启用');
    } catch (error) {
      messageApi.error(getSafeAdminRbacErrorMessage(error, roleStatus === 'disabled' ? '角色停用失败，请稍后重试' : '角色启用失败，请稍后重试'));
    } finally {
      setPendingRoleActionKey('');
    }
  };

  const handleDeleteRole = async (role: AdminRoleViewModel) => {
    setPendingRoleActionKey(role.key);
    try {
      await adminRbacClient.delete(role.key);
      const nextRows = roleRows.filter((item) => item.key !== role.key);
      setRoleRows(nextRows);
      setDraftPermissions((current) => {
        const next = { ...current };
        delete next[role.key];
        return next;
      });
      setSelectedRoleKey(nextRows[0]?.key ?? '');
      messageApi.success('角色已删除');
    } catch (error) {
      messageApi.error(getSafeAdminRbacErrorMessage(error, '角色删除失败，请稍后重试'));
    } finally {
      setPendingRoleActionKey('');
    }
  };

  return (
    <AdminPageShell>
      {contextHolder}
      {canEditRoles ? (
        <Space size={8} wrap>
          <Button icon={<PlusOutlined />} onClick={() => setIsCreateModalOpen(true)}>
            新增角色
          </Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            disabled={!selectedRole || isLoading}
            onClick={() => {
              if (selectedRole) {
                handleOpenEdit(selectedRole);
              }
            }}
          >
            编辑角色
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
      {isLoading && roleRows.length === 0 ? (
        <AdminInlineLoadingState
          title="正在加载角色权限"
          description="保留当前筛选和列表结构，角色与权限配置读取完成后会自动显示。"
        />
      ) : null}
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
                    <Space size={4} wrap>
                      <Button type="link" onClick={() => setSelectedRoleKey(row.key)}>
                        查看权限
                      </Button>
                      {canEditRoles ? (
                        <Button type="link" icon={<EditOutlined />} onClick={() => handleOpenEdit(row)}>
                          编辑
                        </Button>
                      ) : null}
                      {canEditRoles ? (
                        <Button
                          type="link"
                          icon={<StopOutlined />}
                          loading={pendingRoleActionKey === row.key}
                          onClick={() => void handleUpdateRoleStatus(row, row.roleStatus === 'active' ? 'disabled' : 'active')}
                        >
                          {row.roleStatus === 'active' ? '停用' : '启用'}
                        </Button>
                      ) : null}
                      {canEditRoles ? (
                        <Popconfirm
                          title="确认删除角色？"
                          description="删除后不可恢复。"
                          onConfirm={() => void handleDeleteRole(row)}
                          okText="删除"
                          cancelText="取消"
                        >
                          <Button type="link" danger icon={<DeleteOutlined />} loading={pendingRoleActionKey === row.key}>
                            删除
                          </Button>
                        </Popconfirm>
                      ) : null}
                    </Space>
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
            <Card title={selectedRole?.role ?? (isLoading ? '正在加载角色详情' : '角色详情')} className="admin-fill-card">
              {selectedRole ? (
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
                  <Space wrap>
                    <Tag color={selectedRole.roleStatus === 'active' ? 'green' : 'default'}>
                      {selectedRole.roleStatus === 'active' ? '启用中' : '已停用'}
                    </Tag>
                    {selectedRole.protected ? <Tag color="gold">保留角色</Tag> : null}
                    <Tag>{selectedRole.users} 人</Tag>
                  </Space>
                  {permissionSections.map((section) => (
                    <div key={section.title}>
                      <Text strong>{section.title}</Text>
                      <div className="admin-page-stack">
                        {section.permissions.map((permission) => (
                          <Checkbox
                            key={permission.code}
                            checked={selectedPermissions.includes(permission.code)}
                            disabled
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
              ) : isLoading ? (
                <AdminCardLoadingSkeleton
                  title="正在加载角色详情"
                  description="列表和详情会一起刷新，权限配置读取完成后会自动展示。"
                  rows={6}
                />
              ) : (
                <Empty description="暂无角色配置" />
              )}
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
      <Modal
        title="新增角色"
        open={isCreateModalOpen}
        onOk={() => void handleCreate()}
        onCancel={() => {
          setIsCreateModalOpen(false);
          createForm.resetFields();
        }}
        confirmLoading={isCreating}
        okText="创建"
        cancelText="取消"
      >
        <Form form={createForm} layout="vertical">
          <Form.Item label="角色编码" name="roleId" rules={[{ required: true, message: '请输入角色编码' }]}>
            <Input placeholder="例如 platform.custom.reviewer" />
          </Form.Item>
          <Form.Item label="角色名称" name="roleName" rules={[{ required: true, message: '请输入角色名称' }]}>
            <Input placeholder="例如 自定义审核角色" />
          </Form.Item>
          <Form.Item label="范围说明" name="scopeLabel">
            <Input placeholder="例如 平台全局" />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={editingRole ? `编辑角色：${editingRole.role}` : '编辑角色'}
        open={isEditModalOpen}
        onOk={() => void handleEditSave()}
        onCancel={() => {
          setIsEditModalOpen(false);
          setEditingRole(null);
          setEditingRoleKey('');
          setEditError(null);
          editForm.resetFields();
        }}
        confirmLoading={isSaving}
        okButtonProps={{ disabled: isEditLoading || !editingRole || !canEditRoles }}
        okText="保存"
        cancelText="取消"
        destroyOnClose
      >
        {isEditLoading ? (
          <AdminInlineLoadingState title="正在读取角色资料" description="角色名称、范围和权限以接口当前值为准。" />
        ) : editError ? (
          <Alert
            type="error"
            showIcon
            message={editError}
            action={
              <Button type="link" onClick={() => void loadEditingRole(editingRoleKey)}>
                重新加载
              </Button>
            }
          />
        ) : editingRole ? (
          <Form form={editForm} layout="vertical">
            <Form.Item
              label="角色名称"
              name="roleName"
              rules={[
                { required: true, message: '请输入角色名称' },
                { validator: (_, value: string) => value?.trim() ? Promise.resolve() : Promise.reject(new Error('角色名称不能为空')) },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item label="范围说明" name="scopeLabel">
              <Input placeholder="例如 平台全局" />
            </Form.Item>
            <Form.Item label="权限配置" name="permissionCodes">
              <Checkbox.Group style={{ width: '100%' }}>
                <Space direction="vertical" size={16} style={{ width: '100%' }}>
                  {permissionSections.map((section) => (
                    <div key={section.title}>
                      <Text strong>{section.title}</Text>
                      <div className="admin-page-stack">
                        {section.permissions.map((permission) => (
                          <Checkbox key={permission.code} value={permission.code}>
                            <Space direction="vertical" size={0}>
                              <Text>{permission.name}</Text>
                              <Text type="secondary">{permission.description}</Text>
                            </Space>
                          </Checkbox>
                        ))}
                      </div>
                    </div>
                  ))}
                </Space>
              </Checkbox.Group>
            </Form.Item>
          </Form>
        ) : null}
      </Modal>
    </AdminPageShell>
  );
}
