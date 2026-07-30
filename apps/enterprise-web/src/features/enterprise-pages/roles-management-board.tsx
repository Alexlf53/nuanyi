'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
  type TableProps,
} from 'antd';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import {
  createEnterpriseRole,
  deleteEnterpriseRole,
  disableEnterpriseRole,
  enableEnterpriseRole,
  getEnterprisePermissionOptions,
  getEnterpriseRbacSession,
  getEnterpriseRoleActionErrorMessage,
  getEnterpriseRoles,
  getEnterpriseRoleCreateErrorMessage,
  getEnterpriseRoleSaveErrorMessage,
  saveEnterpriseRole,
  type EnterpriseRbacListQuery,
  type EnterpriseRbacPagination,
  type EnterpriseRoleRecord,
} from './enterprise-rbac-client';
import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';
import { useEnterpriseListRequestSequence } from './list-request-sequence';
import { getEnterpriseListRequestErrorToast } from '../enterprise-session/enterprise-api-error';

interface RoleRow {
  key: string;
  name: string;
  permissions: EnterprisePermissionCode[];
  isSystemPreset: boolean;
  statusCode: 'enabled' | 'disabled';
  statusLabel: string;
  updatedAt: string;
  menuScope: string;
  dataScope: string;
}

interface RoleFormValues {
  roleName: string;
  permissionCodes: EnterprisePermissionCode[];
}

interface RoleFilterValues {
  keyword?: string;
}

const DEFAULT_ROLE_FILTER_VALUES: RoleFilterValues = {};
const INITIAL_ROLE_QUERY: EnterpriseRbacListQuery = { page: 1, pageSize: 10 };

export function RolesManagementBoard() {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [roleForm] = Form.useForm<RoleFormValues>();
  const [filterForm] = Form.useForm<RoleFilterValues>();
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const submittedQueryRef = useRef<EnterpriseRbacListQuery>(INITIAL_ROLE_QUERY);
  const [pageInfo, setPageInfo] = useState<EnterpriseRbacPagination>({
    ...INITIAL_ROLE_QUERY,
    totalItems: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [roleSubmitting, setRoleSubmitting] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [actingRoleKey, setActingRoleKey] = useState<string>();
  const [editingRoleId, setEditingRoleId] = useState<string>();
  const settingsActionPermission = resolveEnterpriseSettingsActionPermission({
    permissions: getEnterpriseRbacSession().permissions,
  });
  const permissionOptions = useMemo(() => getEnterprisePermissionOptions(), []);
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadRoles(INITIAL_ROLE_QUERY);
    });
    return () => {
      active = false;
      invalidate();
    };
  }, [invalidate]);

  async function loadRoles(query: EnterpriseRbacListQuery = submittedQueryRef.current) {
    const requestId = beginRequest();
    submittedQueryRef.current = query;
    setLoading(true);
    try {
      const result = await getEnterpriseRoles(query, getEnterpriseRbacSession());
      if (!isLatestRequest(requestId)) return;
      setRoles(result.items.map(toRoleRow));
      setPageInfo(result.pagination);
    } catch (caught) {
      if (!isLatestRequest(requestId)) return;
      setRoles([]);
      setPageInfo((current) => ({ ...current, totalItems: 0, totalPages: 0 }));
      const toastMessage = getEnterpriseListRequestErrorToast(caught);
      if (toastMessage) {
        messageApi.error({ key: 'roles-load-error', content: toastMessage });
      }
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  function openRoleModal(role?: RoleRow) {
    setEditingRoleId(role?.key);
    roleForm.setFieldsValue({
      roleName: role?.name ?? '',
      permissionCodes: role?.permissions ?? [],
    });
    setRoleModalOpen(true);
  }

  function closeRoleModal() {
    setRoleModalOpen(false);
    setEditingRoleId(undefined);
    roleForm.resetFields();
  }

  async function handleSubmitRole(values: RoleFormValues) {
    setRoleSubmitting(true);
    try {
      if (editingRoleId) {
        await saveEnterpriseRole({
          roleId: editingRoleId,
          roleName: values.roleName.trim(),
          permissions: values.permissionCodes,
        }, getEnterpriseRbacSession());
      } else {
        await createEnterpriseRole({
          roleName: values.roleName.trim(),
          permissionCodes: values.permissionCodes,
        }, getEnterpriseRbacSession());
      }
      await loadRoles(submittedQueryRef.current);
      closeRoleModal();
      messageApi.success(editingRoleId ? '角色已保存并刷新列表。' : '角色已新增并刷新列表。');
    } catch (caught) {
      messageApi.error(editingRoleId ? getEnterpriseRoleSaveErrorMessage(caught) : getEnterpriseRoleCreateErrorMessage(caught));
    } finally {
      setRoleSubmitting(false);
    }
  }

  async function handleRoleStatus(role: RoleRow, statusCode: RoleRow['statusCode']) {
    const roleStatusAction = statusCode === 'disabled' ? 'disable' : 'enable';
    setActingRoleKey(`${roleStatusAction}:${role.key}`);
    try {
      if (roleStatusAction === 'enable') {
        await enableEnterpriseRole(role.key, getEnterpriseRbacSession());
      } else {
        await disableEnterpriseRole(role.key, getEnterpriseRbacSession());
      }
      await loadRoles(submittedQueryRef.current);
      messageApi.success(roleStatusAction === 'enable' ? '角色已启用并刷新列表。' : '角色已停用并刷新列表。');
    } catch (caught) {
      messageApi.error(getEnterpriseRoleActionErrorMessage(caught));
    } finally {
      setActingRoleKey(undefined);
    }
  }

  const editingRole = editingRoleId ? roles.find((role) => role.key === editingRoleId) : undefined;

  function confirmRoleStatus(role: RoleRow, statusCode: RoleRow['statusCode']) {
    const roleStatusAction = statusCode === 'disabled' ? '停用' : '启用';
    Modal.confirm({
      title: `确认${roleStatusAction}该角色？`,
      content: `${roleStatusAction}失败会直接展示真实 API 返回结果。`,
      okText: roleStatusAction,
      cancelText: '取消',
      okButtonProps: { danger: statusCode === 'disabled' },
      onOk: () => handleRoleStatus(role, statusCode),
    });
  }

  async function handleDeleteRole(role: RoleRow) {
    setActingRoleKey(`delete:${role.key}`);
    try {
      await deleteEnterpriseRole(role.key, getEnterpriseRbacSession());
      await loadRoles(submittedQueryRef.current);
      if (editingRoleId === role.key) {
        closeRoleModal();
      }
      messageApi.success('角色已删除并刷新列表。');
    } catch (caught) {
      messageApi.error(getEnterpriseRoleActionErrorMessage(caught));
    } finally {
      setActingRoleKey(undefined);
    }
  }

  const roleColumns: TableProps<RoleRow>['columns'] = [
    {
      title: '角色',
      dataIndex: 'name',
      key: 'name',
      width: 168,
      render: (name: string) => (
        <Space orientation="vertical" size={2}>
          <Typography.Text strong>{name}</Typography.Text>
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
      dataIndex: 'statusLabel',
      key: 'statusLabel',
      width: 96,
    },
    { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 168 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 144,
      render: (_, row) => (
        <Space size={0} wrap>
          <Button
            type="link"
            disabled={!settingsActionPermission.enabled}
            onClick={() => openRoleModal(row)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除该角色？"
            description="若命中保留角色或已绑定账号保护，会直接展示真实失败提示。"
            okText="删除"
            cancelText="取消"
            onConfirm={() => void handleDeleteRole(row)}
            disabled={!settingsActionPermission.enabled}
          >
            <Button
              type="link"
              danger
              disabled={!settingsActionPermission.enabled || row.isSystemPreset}
              loading={actingRoleKey === `delete:${row.key}`}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <EnterpriseSearchCard<RoleFilterValues>
              form={filterForm}
              initialValues={DEFAULT_ROLE_FILTER_VALUES}
              onFinish={(values) => void loadRoles({
                keyword: values.keyword,
                page: 1,
                pageSize: INITIAL_ROLE_QUERY.pageSize,
              })}
            >
              <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
                <Form.Item<RoleFilterValues> name="keyword" label="角色关键词">
                  <Input placeholder="搜索角色名称" allowClear />
                </Form.Item>
              </div>
              <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
                <Form.Item label=" ">
                  <Space>
                    <Button type="primary" htmlType="submit">查询</Button>
                    <Button
                      onClick={() => {
                        filterForm.resetFields();
                        void loadRoles(INITIAL_ROLE_QUERY);
                      }}
                    >
                      重置
                    </Button>
                  </Space>
                </Form.Item>
              </div>
            </EnterpriseSearchCard>
            <Card
              className="enterprise-list-card"
              title="角色列表"
              extra={(
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => openRoleModal()}
                  disabled={!settingsActionPermission.enabled}
                >
                  新增角色
                </Button>
              )}
            >
              <Table
                rowKey="key"
                columns={roleColumns}
                dataSource={roles}
                loading={loading}
                pagination={{
                  current: pageInfo.page,
                  pageSize: pageInfo.pageSize,
                  total: pageInfo.totalItems,
                  showSizeChanger: false,
                  onChange: (page) => void loadRoles({ ...submittedQueryRef.current, page }),
                }}
                scroll={{ x: 980 }}
              />
            </Card>
      </Space>
      <Modal
        title={editingRoleId ? '编辑角色' : '新增角色'}
        open={roleModalOpen}
        confirmLoading={roleSubmitting}
        okText="保存"
        cancelText="取消"
        destroyOnHidden
        onOk={() => void roleForm.submit()}
        onCancel={() => {
          if (!roleSubmitting) {
            closeRoleModal();
          }
        }}
        okButtonProps={{ disabled: !settingsActionPermission.enabled || Boolean(actingRoleKey) }}
      >
        <Form<RoleFormValues>
          form={roleForm}
          layout="vertical"
          onFinish={(values) => void handleSubmitRole(values)}
        >
          <Form.Item
            label="角色名称"
            name="roleName"
            rules={[{ required: true, message: '请输入角色名称' }]}
          >
            <Input placeholder="例如：校园招聘专员" />
          </Form.Item>
          <Form.Item
            label="权限"
            name="permissionCodes"
            rules={[{ required: true, message: '请至少选择一项权限' }]}
          >
            <Select
              mode="multiple"
              options={[
                {
                  label: '菜单权限',
                  options: permissionOptions.filter((item) => item.type === 'menu'),
                },
                {
                  label: '操作权限',
                  options: permissionOptions.filter((item) => item.type === 'button'),
                },
              ]}
              placeholder="请选择角色权限"
              disabled={!settingsActionPermission.enabled}
            />
          </Form.Item>
          {editingRole ? (
            <Form.Item label="角色状态">
              <Radio.Group
                value={editingRole.statusCode}
                disabled={!settingsActionPermission.enabled || roleSubmitting || editingRole.isSystemPreset}
                onChange={(event) => confirmRoleStatus(editingRole, event.target.value)}
              >
                <Radio value="enabled">启用</Radio>
                <Radio value="disabled">停用</Radio>
              </Radio.Group>
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
    </Space>
  );
}

function toRoleRow(role: EnterpriseRoleRecord): RoleRow {
  return {
    key: role.roleId,
    name: role.roleName,
    permissions: role.permissions,
    isSystemPreset: role.isSystemPreset,
    statusCode: role.status,
    statusLabel: role.status === 'disabled' ? '停用' : '启用',
    updatedAt: role.updatedAt ?? '刚刚更新',
    menuScope: role.menuScopeLabel ?? '按权限码配置',
    dataScope: role.dataScopeLabel ?? '按企业账号范围',
  };
}
