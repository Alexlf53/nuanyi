'use client';

import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, Empty, Form, Input, Modal, Popconfirm, Radio, Space, Table, Tag, Tooltip, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminInlineLoadingState } from '../shared/admin-loading-state';
import { isAdminNetworkBusyMessage } from '../shared/admin-api-client';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminErrorToast } from '../../admin-error-toast';
import { ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS } from '../shared/admin-permission-facade';
import { FilterCard } from '../shared/filter-card';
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
import { getRoleDeleteBlockReason } from './role-delete-policy';

const { Text } = Typography;

type AdminRoleEditFormValues = Omit<AdminRoleSavePayload, 'roleId'> & {
  roleStatus: AdminRoleViewModel['roleStatus'];
};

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
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRoleViewModel | null>(null);
  const [editingRoleKey, setEditingRoleKey] = useState('');
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingRoleKey, setDeletingRoleKey] = useState<string>('');
  const [messageApi, contextHolder] = message.useMessage();

  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    try {
      const rows = await adminRbacClient.list();
      setRoleRows(rows);
    } catch (error) {
      setRoleRows([]);
      const errorMessage = getSafeAdminRbacErrorMessage(error);
      if (!isAdminNetworkBusyMessage(errorMessage)) messageApi.error(errorMessage);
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
        roleStatus: currentRole.roleStatus,
      });
    } catch (error) {
      setEditError(getSafeAdminRbacErrorMessage(error, '角色详情加载失败，请稍后重试'));
    } finally {
      setIsEditLoading(false);
    }
  }, [editForm]);

  const handleOpenEdit = (role: AdminRoleViewModel) => {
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
      const refreshedRole = await adminRbacClient.saveProfileAndStatus({
        roleId: editingRole.key,
        roleName: values.roleName.trim(),
        scopeLabel: values.scopeLabel?.trim() || undefined,
        permissionCodes: values.permissionCodes,
        roleStatus: values.roleStatus,
      });
      setRoleRows((current) => current.map((role) => role.key === refreshedRole.key ? refreshedRole : role));
      setEditingRole(refreshedRole);
      setIsEditModalOpen(false);
      editForm.resetFields();
      await refresh();
      messageApi.success('角色资料已保存');
    } catch (error) {
      const errorMessage = getSafeAdminRbacErrorMessage(error, '角色保存失败，请稍后重试');
      if (!isAdminNetworkBusyMessage(errorMessage)) messageApi.error(errorMessage);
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
      setIsCreateModalOpen(false);
      createForm.resetFields();
      messageApi.success('角色已创建');
    } catch (error) {
      const errorMessage = getSafeAdminRbacErrorMessage(error, '角色创建失败，请稍后重试');
      if (!isAdminNetworkBusyMessage(errorMessage)) messageApi.error(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteRole = async (role: AdminRoleViewModel) => {
    setDeletingRoleKey(role.key);
    try {
      await adminRbacClient.delete(role.key);
      const nextRows = roleRows.filter((item) => item.key !== role.key);
      setRoleRows(nextRows);
      messageApi.success('角色已删除');
    } catch (error) {
      messageApi.error(getSafeAdminRbacErrorMessage(error, '角色删除失败，请稍后重试'));
    } finally {
      setDeletingRoleKey('');
    }
  };

  return (
    <AdminPageShell>
      {contextHolder}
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
      <Card
        title="角色列表"
        className="admin-fill-card"
        extra={canEditRoles ? (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateModalOpen(true)}>
            新增角色
          </Button>
        ) : null}
      >
            <Table
              columns={[
                ...roleColumns,
                {
                  title: '操作',
                  key: 'action',
                  fixed: 'right',
                  width: 116,
                  render: (_, row) => (
                    <Space size={4}>
                      {canEditRoles ? (
                        <Button type="link" onClick={() => handleOpenEdit(row)}>
                          编辑
                        </Button>
                      ) : null}
                      {canEditRoles && getRoleDeleteBlockReason(row) ? (
                        <Tooltip title={getRoleDeleteBlockReason(row)}>
                          <span>
                            <Button type="link" danger disabled>
                              删除
                            </Button>
                          </span>
                        </Tooltip>
                      ) : canEditRoles ? (
                        <Popconfirm
                          title="确认删除角色？"
                          description="删除后不可恢复。"
                          onConfirm={() => void handleDeleteRole(row)}
                          okText="删除"
                          cancelText="取消"
                        >
                          <Button type="link" danger loading={deletingRoleKey === row.key}>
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
              scroll={{ x: 980 }}
              size="middle"
            />
      </Card>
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
          <section className="admin-role-modal-section">
            <Text strong className="admin-role-modal-section-title">基础信息</Text>
            <Form.Item label="角色编码" name="roleId" rules={[{ required: true, message: '请输入角色编码' }]}>
              <Input placeholder="例如 platform.custom.reviewer" />
            </Form.Item>
            <Form.Item label="角色名称" name="roleName" rules={[{ required: true, message: '请输入角色名称' }]}>
              <Input placeholder="例如 自定义审核角色" />
            </Form.Item>
            <Form.Item label="角色说明" name="scopeLabel">
              <Input placeholder="例如 平台全局" />
            </Form.Item>
          </section>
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
        width={620}
        style={{ top: 24, paddingBottom: 24 }}
        styles={{
          container: {
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 48px)',
          },
          body: {
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            paddingRight: 8,
          },
          footer: {
            flex: '0 0 auto',
            marginTop: 16,
          },
        }}
      >
        {isEditLoading ? (
          <AdminInlineLoadingState title="正在读取角色资料" description="角色名称、角色说明和权限以接口当前值为准。" />
        ) : editError ? (
          <AdminErrorToast content={editError} />
        ) : editingRole ? (
          <Form form={editForm} layout="vertical">
            <section className="admin-role-modal-section">
              <Text strong className="admin-role-modal-section-title">基础信息</Text>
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
              <Form.Item label="角色说明" name="scopeLabel">
                <Input placeholder="例如 平台全局" />
              </Form.Item>
              <Form.Item label="状态" name="roleStatus" rules={[{ required: true, message: '请选择角色状态' }]}>
                <Radio.Group>
                  <Radio value="active">启用</Radio>
                  <Radio value="disabled">停用</Radio>
                </Radio.Group>
              </Form.Item>
            </section>
            <section className="admin-role-modal-section">
              <Text strong className="admin-role-modal-section-title">权限配置</Text>
              <Form.Item name="permissionCodes" noStyle>
                <Checkbox.Group style={{ width: '100%' }}>
                  <Space direction="vertical" size={16} style={{ width: '100%' }}>
                    {permissionSections.map((section) => (
                      <div key={section.title}>
                        <Text strong>{section.title}</Text>
                        <div className="admin-role-permission-section">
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
            </section>
          </Form>
        ) : null}
      </Modal>
    </AdminPageShell>
  );
}
