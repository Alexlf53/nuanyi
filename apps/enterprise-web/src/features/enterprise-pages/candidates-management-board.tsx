'use client';

import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { Card, Drawer, Form, Space, Table, Typography, message } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { CandidateListQuery, CandidateRecord } from './candidates/candidate-contract';
import {
  createEnterpriseCandidateSessionContext,
  getEnterpriseCandidate,
  listEnterpriseCandidates,
} from './candidates/candidate-management-adapter';
import {
  createCandidateColumns,
  getReadableCandidateBoardError,
  initialCandidateQuery,
  CandidateFilterForm,
  CandidateTableEmpty,
  renderCandidateDetailContent,
  candidateDetailFieldConfigs,
  type CandidateQueryFormValues,
} from './candidates-management-board.config';
import { useEnterpriseListRequestSequence } from './list-request-sequence';

export function CandidatesManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<CandidateQueryFormValues>();
  const sessionContext = useMemo(() => createEnterpriseCandidateSessionContext(session), [session]);
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [submittedFilters, setSubmittedFilters] = useState<CandidateQueryFormValues>(initialCandidateQuery);
  const submittedFiltersRef = useRef<CandidateQueryFormValues>(initialCandidateQuery);
  const [pageInfo, setPageInfo] = useState({
    page: initialCandidateQuery.page ?? 1,
    pageSize: initialCandidateQuery.pageSize ?? 10,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailCandidate, setDetailCandidate] = useState<CandidateRecord>();
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [activeCandidateId, setActiveCandidateId] = useState<string>();
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();

  function updateSubmittedFilters(filters: CandidateQueryFormValues) {
    submittedFiltersRef.current = filters;
    setSubmittedFilters(filters);
  }

  async function loadCandidates(query: CandidateListQuery = initialCandidateQuery) {
    const requestId = beginRequest();
    updateSubmittedFilters(query);
    setLoading(true);
    setListErrorMessage(undefined);
    try {
      const result = await listEnterpriseCandidates(query, sessionContext);
      if (!isLatestRequest(requestId)) return;
      setCandidates(result.items);
      setPageInfo({
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (error) {
      if (!isLatestRequest(requestId)) return;
      const readableError = getReadableCandidateBoardError(error, '人才列表暂不可用，请稍后重试');
      setCandidates([]);
      setPageInfo((current) => ({ ...current, total: 0, totalPages: 0 }));
      setListErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadCandidates(initialCandidateQuery);
    });
    return () => { active = false; invalidate(); };
  }, [sessionContext]);

  async function openDetailDrawer(candidate: CandidateRecord) {
    setActiveCandidateId(candidate.candidateId);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailCandidate(undefined);
    setDetailErrorMessage(undefined);
    try {
      setDetailCandidate(await getEnterpriseCandidate(candidate.candidateId, sessionContext));
    } catch (error) {
      const readableError = getReadableCandidateBoardError(error, '简历详情暂不可用，请稍后重试');
      setDetailErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setDetailLoading(false);
    }
  }

  const columns = createCandidateColumns({
    onOpenDetail: openDetailDrawer,
  });

  function handlePageChange(page: number) {
    void loadCandidates({ ...submittedFiltersRef.current, page });
  }

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <CandidateFilterForm
          queryForm={queryForm}
          onSearch={(values) => void loadCandidates({
            ...values,
            page: 1,
            pageSize: initialCandidateQuery.pageSize,
          })}
          onReset={() => {
            queryForm.resetFields();
            void loadCandidates(initialCandidateQuery);
          }}
        />

        <Card title="人才搜索">
          <Table
            rowKey="candidateId"
            columns={columns}
            dataSource={candidates}
            loading={loading}
            locale={{
              emptyText: <CandidateTableEmpty
                listErrorMessage={listErrorMessage}
                submittedFilters={submittedFilters}
              />,
            }}
            pagination={{
              current: pageInfo.page,
              pageSize: pageInfo.pageSize,
              total: pageInfo.total,
              showSizeChanger: false,
              onChange: handlePageChange,
            }}
            scroll={{ x: 1120 }}
          />
        </Card>
      </Space>

      <Drawer
        title={<Typography.Text strong>简历详情</Typography.Text>}
        open={detailOpen}
        width={760}
        destroyOnHidden
        loading={detailLoading}
        onClose={() => setDetailOpen(false)}
      >
        {renderCandidateDetailContent({
          detailCandidate,
          detailErrorMessage,
          detailLoading,
          activeCandidateId,
          fieldConfig: candidateDetailFieldConfigs.candidateManagement,
          onReloadDetail: async (candidateId) => {
            setDetailLoading(true);
            try {
              setDetailCandidate(await getEnterpriseCandidate(candidateId, sessionContext));
              setDetailErrorMessage(undefined);
            } catch (error) {
              setDetailErrorMessage(getReadableCandidateBoardError(error, '简历详情暂不可用，请稍后重试'));
            } finally {
              setDetailLoading(false);
            }
          },
        })}
      </Drawer>
    </>
  );
}
