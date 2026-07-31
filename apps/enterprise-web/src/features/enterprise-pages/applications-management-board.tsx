'use client';

import {
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';
import {
  Card,
  Form,
  Space,
  Table,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';

import { normalizeEnterpriseListFilter, resetEnterpriseListFilter } from './filters/enterprise-list-filter-adapter';

import {
  createEnterpriseDeliverySessionContext,
  deliveryResumeFieldLabels,
  getEnterpriseDelivery,
  listEnterpriseDeliveries,
  prepareEnterpriseDeliveryAction,
  type DeliveryActionType,
  type DeliveryDetailRecord,
  type DeliveryInterviewInviteFormValues,
  type DeliveryInterviewMethod,
  type DeliveryRecord,
} from './applications/delivery-management-adapter';
import { getEnterpriseDeliveryJobAddress } from './applications/delivery-api-client';
import {
  buildDeliveryActionKey,
  createApplicationsColumns,
  getReadableBoardError,
  initialDeliveryQuery,
  renderApplicationsFilterForm,
  renderApplicationsDetailDrawer,
  renderApplicationsTableEmpty,
  renderInviteInterviewModal,
  shouldShowDeliveryActionInfo,
  type DeliveryQueryFormValues,
} from './applications-management-board.config';
import {
  getDeliveryActionRefreshWarningMessage,
  getDeliveryActionSuccessMessage,
} from './applications/delivery-management-adapter';
import { useEnterpriseListRequestSequence } from './list-request-sequence';
import {
  getTalentSearchResume,
  type TalentSearchResumeRecord,
} from './talent-search/talent-search-resume-adapter';

export function ApplicationsManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<DeliveryQueryFormValues>();
  const [inviteInterviewForm] = Form.useForm();
  const sessionContext = useMemo(() => createEnterpriseDeliverySessionContext(session), [session]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [pageInfo, setPageInfo] = useState({ page: initialDeliveryQuery.page ?? 1, pageSize: initialDeliveryQuery.pageSize ?? 10, total: 0 });
  const [submittedFilters, setSubmittedFilters] = useState<DeliveryQueryFormValues>(() => resetEnterpriseListFilter(initialDeliveryQuery));
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailDelivery, setDetailDelivery] = useState<DeliveryDetailRecord>();
  const [detailResume, setDetailResume] = useState<TalentSearchResumeRecord>();
  const [detailResumeLoading, setDetailResumeLoading] = useState(false);
  const [detailResumeErrorMessage, setDetailResumeErrorMessage] = useState<string>();
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [activeDeliveryId, setActiveDeliveryId] = useState<string>();
  const [runningActionKey, setRunningActionKey] = useState<string>();
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteTarget, setInviteTarget] = useState<DeliveryRecord>();
  const [inviteInterviewMethod, setInviteInterviewMethod] = useState<DeliveryInterviewMethod>('online');
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();

  async function loadDeliveries(
    query: DeliveryQueryFormValues = initialDeliveryQuery,
    options: { showErrorMessage?: boolean; throwOnError?: boolean } = {},
  ) {
    const requestId = beginRequest();
    const showErrorMessage = options.showErrorMessage ?? true;
    setSubmittedFilters(query);
    setLoading(true);
    setListErrorMessage(undefined);
    try {
      const result = await listEnterpriseDeliveries(query, sessionContext);
      if (!isLatestRequest(requestId)) return;
      setDeliveries(result.items);
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
    } catch (error) {
      if (!isLatestRequest(requestId)) return;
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
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void loadDeliveries(initialDeliveryQuery); });
    return () => { active = false; invalidate(); };
  }, [messageApi, sessionContext]);

  async function openDetailDrawerById(deliveryId: string) {
    setActiveDeliveryId(deliveryId);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailDelivery(undefined);
    setDetailResume(undefined);
    setDetailResumeErrorMessage(undefined);
    setDetailErrorMessage(undefined);
    try {
      const delivery = await getEnterpriseDelivery(deliveryId, sessionContext);
      setDetailDelivery(delivery);
      void loadDetailResume(delivery.candidateId);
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
    if (record.availableActions.mark_viewed.enabled) {
      const feedback = await prepareEnterpriseDeliveryAction(record, 'mark_viewed', sessionContext);
      if (!feedback.ok) {
        messageApi.info(feedback.message);
      } else {
        try {
          await loadDeliveries(submittedFilters, { showErrorMessage: false, throwOnError: true });
        } catch {
          messageApi.warning(getDeliveryActionRefreshWarningMessage('mark_viewed'));
        }
      }
    }
    await openDetailDrawerById(record.deliveryId);
  }

  function loadDetailResume(candidateId: string) {
    setDetailResumeLoading(true);
    setDetailResume(undefined);
    setDetailResumeErrorMessage(undefined);
    return getTalentSearchResume(candidateId)
      .then(setDetailResume)
      .catch((error: Error) => setDetailResumeErrorMessage(error.message))
      .finally(() => setDetailResumeLoading(false));
  }

  async function handleDeliveryAction(record: DeliveryRecord, actionType: DeliveryActionType) {
    if (runningActionKey) {
      return;
    }

    if (actionType === 'invite_interview') {
      setInviteTarget(record);
      setInviteInterviewMethod('online');
      inviteInterviewForm.resetFields();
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

  async function handleInviteInterviewMethodChange(method: DeliveryInterviewMethod) {
    setInviteInterviewMethod(method);
    inviteInterviewForm.setFieldsValue({
      interviewMethod: method,
      interviewLink: undefined,
      interviewLocation: undefined,
    });

    if (method === 'onsite' && inviteTarget) {
      try {
        const address = await getEnterpriseDeliveryJobAddress(inviteTarget.jobId, sessionContext);
        inviteInterviewForm.setFieldsValue({ interviewLocation: address });
      } catch (error) {
        messageApi.error(getReadableBoardError(error, '职位地址暂不可用，请稍后重试'));
      }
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
          interviewLink: values.interviewLink,
          interviewLocation: values.interviewLocation,
          contactName: values.contactName,
          contactMobile: values.contactMobile,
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
    await loadDeliveries(normalizeEnterpriseListFilter({ ...values, page: 1, pageSize: initialDeliveryQuery.pageSize }));
  }

  async function handleReset() {
    queryForm.resetFields();
    await loadDeliveries(resetEnterpriseListFilter(initialDeliveryQuery));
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

        <Card className="enterprise-list-card" title="收到的简历">
          <Table
            rowKey="deliveryId"
            columns={columns}
            dataSource={deliveries}
            loading={loading}
            locale={{
              emptyText: renderApplicationsTableEmpty({
                listErrorMessage,
                submittedFilters,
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

      {renderApplicationsDetailDrawer({
        open: detailOpen,
        detailDelivery,
        detailErrorMessage,
        detailLoading,
        activeDeliveryId,
        runningActionKey,
        onReloadDetail: openDetailDrawerById,
        resume: detailResume,
        resumeLoading: detailResumeLoading,
        resumeErrorMessage: detailResumeErrorMessage,
        onReloadResume: loadDetailResume,
        onClose: () => setDetailOpen(false),
        onAction: handleDeliveryAction,
      })}

      {renderInviteInterviewModal({
        form: inviteInterviewForm,
        interviewMethod: inviteInterviewMethod,
        open: inviteModalOpen,
        submitting: Boolean(runningActionKey && inviteTarget),
        onCancel: () => {
          inviteInterviewForm.resetFields();
          setInviteTarget(undefined);
          setInviteModalOpen(false);
        },
        onInterviewMethodChange: (method) => void handleInviteInterviewMethodChange(method),
        onSubmit: () => void handleSubmitInviteInterview(),
      })}
    </>
  );
}
