'use client';

import {
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';
import {
  Card,
  Drawer,
  Flex,
  Form,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';

import {
  createEnterpriseDeliverySessionContext,
  deliveryResumeFieldLabels,
  getEnterpriseDelivery,
  listEnterpriseDeliveries,
  prepareEnterpriseDeliveryAction,
  type DeliveryActionType,
  type DeliveryRecord,
} from './applications/delivery-management-adapter';
import {
  buildDeliveryActionKey,
  createApplicationsColumns,
  getReadableBoardError,
  initialDeliveryQuery,
  renderApplicationsFilterForm,
  renderApplicationsTableEmpty,
  renderDeliveryDetailContent,
  renderInviteInterviewModal,
  shouldShowDeliveryActionInfo,
  DeliveryStatusText,
  type DeliveryQueryFormValues,
} from './applications-management-board.config';
import {
  getDeliveryActionRefreshWarningMessage,
  getDeliveryActionSuccessMessage,
} from './applications/delivery-management-adapter';

export function ApplicationsManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<DeliveryQueryFormValues>();
  const [inviteInterviewForm] = Form.useForm();
  const sessionContext = useMemo(() => createEnterpriseDeliverySessionContext(session), [session]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [pageInfo, setPageInfo] = useState({ page: initialDeliveryQuery.page ?? 1, pageSize: initialDeliveryQuery.pageSize ?? 10, total: 0 });
  const [submittedFilters, setSubmittedFilters] = useState<DeliveryQueryFormValues>(initialDeliveryQuery);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailDelivery, setDetailDelivery] = useState<DeliveryRecord>();
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [activeDeliveryId, setActiveDeliveryId] = useState<string>();
  const [runningActionKey, setRunningActionKey] = useState<string>();
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteTarget, setInviteTarget] = useState<DeliveryRecord>();

  async function loadDeliveries(
    query: DeliveryQueryFormValues = initialDeliveryQuery,
    options: { showErrorMessage?: boolean; throwOnError?: boolean } = {},
  ) {
    const showErrorMessage = options.showErrorMessage ?? true;
    setSubmittedFilters(query);
    setLoading(true);
    setListErrorMessage(undefined);
    try {
      const result = await listEnterpriseDeliveries(query, sessionContext);
      setDeliveries(result.items);
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
    } catch (error) {
      const readableError = getReadableBoardError(error, '简历列表暂不可用，请稍后重试');
      setDeliveries([]);
      setPageInfo((current) => ({ ...current, total: 0 }));
      setListErrorMessage(readableError);
      if (showErrorMessage) {
        messageApi.error(readableError);
      }
      if (options.throwOnError) {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    void listEnterpriseDeliveries(initialDeliveryQuery, sessionContext)
      .then((result) => {
        if (ignore) {
          return;
        }
        setSubmittedFilters(initialDeliveryQuery);
        setListErrorMessage(undefined);
        setDeliveries(result.items);
        setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
      })
      .catch((error) => {
        if (ignore) {
          return;
        }
        const readableError = getReadableBoardError(error, '简历列表暂不可用，请稍后重试');
        setDeliveries([]);
        setPageInfo((current) => ({ ...current, total: 0 }));
        setListErrorMessage(readableError);
        messageApi.error(readableError);
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [messageApi, sessionContext]);

  async function openDetailDrawerById(deliveryId: string) {
    setActiveDeliveryId(deliveryId);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailDelivery(undefined);
    setDetailErrorMessage(undefined);
    try {
      setDetailDelivery(await getEnterpriseDelivery(deliveryId, sessionContext));
    } catch (error) {
      const readableError = getReadableBoardError(error, '简历详情暂不可用，请稍后重试');
      setDetailDelivery(undefined);
      setDetailErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setDetailLoading(false);
    }
  }

  async function openDetailDrawer(record: DeliveryRecord) {
    await openDetailDrawerById(record.deliveryId);
  }

  async function handleDeliveryAction(record: DeliveryRecord, actionType: DeliveryActionType) {
    if (runningActionKey) {
      return;
    }

    if (actionType === 'invite_interview') {
      setInviteTarget(record);
      inviteInterviewForm.setFieldsValue({
        interviewMethod: 'online',
      });
      setInviteModalOpen(true);
      return;
    }

    const actionKey = buildDeliveryActionKey(record.deliveryId, actionType);
    setRunningActionKey(actionKey);
    try {
      const feedback = await prepareEnterpriseDeliveryAction(record, actionType, sessionContext);
      if (!feedback.ok) {
        if (shouldShowDeliveryActionInfo(feedback.message)) {
          messageApi.info(feedback.message);
        } else {
          messageApi.warning(feedback.message);
        }
        return;
      } else {
        try {
          await loadDeliveries(submittedFilters, { showErrorMessage: false, throwOnError: true });
        } catch {
          messageApi.warning(getDeliveryActionRefreshWarningMessage(actionType));
          return;
        }

        if (detailOpen && activeDeliveryId === record.deliveryId) {
          setDetailErrorMessage(undefined);
          setDetailDelivery(feedback.detail ?? await getEnterpriseDelivery(record.deliveryId, sessionContext));
        }

        messageApi.success(getDeliveryActionSuccessMessage(actionType));
      }
    } finally {
      setRunningActionKey(undefined);
    }
  }

  async function handleSubmitInviteInterview() {
    if (!inviteTarget || runningActionKey) {
      return;
    }

    const actionKey = buildDeliveryActionKey(inviteTarget.deliveryId, 'invite_interview');
    setRunningActionKey(actionKey);
    try {
      const values = await inviteInterviewForm.validateFields();
      const interviewTime = values.interviewTime?.toISOString?.();
      const feedback = await prepareEnterpriseDeliveryAction(
        inviteTarget,
        'invite_interview',
        sessionContext,
        {
          interviewTime,
          interviewMethod: values.interviewMethod,
          interviewAddress: values.interviewAddress,
          remark: values.remark,
        },
      );

      if (!feedback.ok) {
        messageApi.warning(feedback.message);
        return;
      }

      try {
        await loadDeliveries(submittedFilters, { showErrorMessage: false, throwOnError: true });
        if (detailOpen && activeDeliveryId === inviteTarget.deliveryId) {
          setDetailErrorMessage(undefined);
          setDetailDelivery(feedback.detail ?? await getEnterpriseDelivery(inviteTarget.deliveryId, sessionContext));
        }
      } catch {
        messageApi.warning(getDeliveryActionRefreshWarningMessage('invite_interview'));
        return;
      }

      inviteInterviewForm.resetFields();
      setInviteTarget(undefined);
      setInviteModalOpen(false);
      messageApi.success(getDeliveryActionSuccessMessage('invite_interview'));
    } finally {
      setRunningActionKey(undefined);
    }
  }

  async function handleSearch(values: DeliveryQueryFormValues) {
    await loadDeliveries({ ...values, page: 1, pageSize: initialDeliveryQuery.pageSize });
  }

  async function handleReset() {
    queryForm.resetFields();
    await loadDeliveries(initialDeliveryQuery);
  }

  const columns = createApplicationsColumns({
    runningActionKey,
    resumeFieldLabels: deliveryResumeFieldLabels,
    onOpenDetail: openDetailDrawer,
    onAction: handleDeliveryAction,
  });

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        {renderApplicationsFilterForm({
          queryForm,
          resumeFieldLabels: deliveryResumeFieldLabels,
          onSearch: (values) => void handleSearch(values),
          onReset: () => void handleReset(),
        })}

        <Card title="收到的简历">
          <Table
            rowKey="deliveryId"
            columns={columns}
            dataSource={deliveries}
            loading={loading}
            locale={{
              emptyText: renderApplicationsTableEmpty({
                listErrorMessage,
                submittedFilters,
                onReload: () => void loadDeliveries(submittedFilters),
              }),
            }}
            pagination={{
              current: pageInfo.page,
              pageSize: pageInfo.pageSize,
              total: pageInfo.total,
              showSizeChanger: false,
              onChange: (page) => void loadDeliveries({ ...submittedFilters, page }),
            }}
            scroll={{ x: 1418 }}
          />
        </Card>
      </Space>

      <Drawer
        title={
          <Flex justify="space-between" align="center" gap={16} wrap>
            <Typography.Text strong>简历详情</Typography.Text>
            {detailDelivery ? <DeliveryStatusText status={detailDelivery.status} /> : null}
          </Flex>
        }
        open={detailOpen}
        width={760}
        destroyOnHidden
        loading={detailLoading}
        onClose={() => setDetailOpen(false)}
      >
        {renderDeliveryDetailContent({
          detailDelivery,
          detailErrorMessage,
          detailLoading,
          activeDeliveryId,
          runningActionKey,
          onReloadDetail: openDetailDrawerById,
          onClose: () => setDetailOpen(false),
          onAction: handleDeliveryAction,
        })}
      </Drawer>

      {renderInviteInterviewModal({
        form: inviteInterviewForm,
        open: inviteModalOpen,
        submitting: Boolean(runningActionKey && inviteTarget),
        onCancel: () => {
          inviteInterviewForm.resetFields();
          setInviteTarget(undefined);
          setInviteModalOpen(false);
        },
        onSubmit: () => void handleSubmitInviteInterview(),
      })}
    </>
  );
}
