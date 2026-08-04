'use client';

import { Button, Card, Empty, Form, Input, Select, Space, Table, message } from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import type { EnterpriseCandidateByJobOptionDto } from '@nuanyi/shared-kernel';
import { useEffect, useRef, useState } from 'react';

import { formatEnterpriseJobTime } from '../jobs/job-mapper';
import { useEnterpriseListRequestSequence } from '../list-request-sequence';
import { searchEnterpriseTalentByJob } from './talent-job-search-api';
import type { TalentJobSearchQuery, TalentJobSearchRecord } from './talent-job-search-contract';
import { createTalentJobSearchActionColumn } from '../talent-search-action-columns';
import { TalentSearchResumeDrawer } from '../talent-search/talent-search-resume-drawer';

const initialQuery: TalentJobSearchQuery = { sort: 'match', page: 1, pageSize: 10 };

export function createTalentJobSearchColumns(input: {
  sort: TalentJobSearchQuery['sort'];
  onOpenDetail: (candidateId: string) => void;
}): ColumnsType<TalentJobSearchRecord> {
  return [
    { title: '候选人', dataIndex: 'candidateName', key: 'candidateName' },
    { title: '学历', dataIndex: 'highestEducation', key: 'highestEducation' },
    { title: '工作年限', dataIndex: 'workYears', key: 'workYears' },
    {
      title: '简历更新时间',
      key: 'updatedAt',
      sorter: true,
      sortOrder: input.sort === 'updated_at' ? 'descend' : null,
      render: (_, row) => formatEnterpriseJobTime(row.updatedAt),
    },
    createTalentJobSearchActionColumn<TalentJobSearchRecord>(input.onOpenDetail),
  ];
}

export function TalentJobSearchBoard() {
  const [form] = Form.useForm<Pick<TalentJobSearchQuery, 'keyword'>>();
  const [rows, setRows] = useState<TalentJobSearchRecord[]>([]);
  const [jobOptions, setJobOptions] = useState<EnterpriseCandidateByJobOptionDto[]>([]);
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);
  const [sort, setSort] = useState<TalentJobSearchQuery['sort']>('match');
  const queryRef = useRef<TalentJobSearchQuery>(initialQuery);
  const [pageInfo, setPageInfo] = useState({ page: 1, pageSize: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [detailCandidateId, setDetailCandidateId] = useState<string>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();

  async function load(nextQuery: TalentJobSearchQuery) {
    const requestId = beginRequest();
    queryRef.current = nextQuery;
    setSort(nextQuery.sort ?? 'match');
    setLoading(true);
    setErrorMessage(undefined);

    try {
      const result = await searchEnterpriseTalentByJob(nextQuery);
      if (!isLatestRequest(requestId)) return;
      queryRef.current = {
        ...nextQuery,
        jobIds: result.selectedJobIds,
        sort: result.activeSort,
      };
      setRows(result.items);
      setJobOptions(result.jobOptions);
      setSelectedJobIds(result.selectedJobIds);
      setSort(result.activeSort);
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
    } catch (error) {
      if (!isLatestRequest(requestId)) return;
      const text = error instanceof Error ? error.message : '按职位搜索暂不可用，请稍后重试';
      setRows([]);
      setPageInfo((current) => ({ ...current, total: 0 }));
      setErrorMessage(text);
      messageApi.error(text);
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void load(initialQuery);
    });
    return () => {
      active = false;
      invalidate();
    };
  }, []);

  const columns = createTalentJobSearchColumns({
    sort,
    onOpenDetail: (candidateId) => setDetailCandidateId(candidateId),
  });

  const emptyContent = loading
    ? <Empty description="正在加载人才匹配" />
    : errorMessage
      ? <Empty description={errorMessage} />
      : jobOptions.length === 0
        ? <Empty description="暂无已上架职位" />
        : <Empty description="暂无匹配人才" />;

  const handleTableChange: TableProps<TalentJobSearchRecord>['onChange'] = (_, __, sorter, extra) => {
    if (extra.action !== 'sort') return;
    const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;
    const nextSort = activeSorter.columnKey === 'updatedAt' ? 'updated_at' : 'match';
    void load({ ...queryRef.current, sort: nextSort, page: 1 });
  };

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <Card title="人才推荐">
          <Form
            form={form}
            layout="vertical"
            onFinish={(values) => void load({ ...queryRef.current, ...values, page: 1 })}
          >
            <div className="enterprise-talent-search-filter-grid">
              <Form.Item name="keyword" label="关键词">
                <Input placeholder="搜索候选人或职位" allowClear />
              </Form.Item>
              <Form.Item className="enterprise-talent-search-filter-actions" label=" ">
                <Space>
                  <Button type="primary" htmlType="submit">查询</Button>
                  <Button onClick={() => { form.resetFields(); void load(initialQuery); }}>重置</Button>
                </Space>
              </Form.Item>
            </div>
          </Form>
        </Card>
        <Card
          className="enterprise-list-card"
          title={(
            <Space size={12}>
              <span>人才推荐</span>
              {jobOptions.length > 0 ? (
                <Select
                  allowClear
                  maxTagCount="responsive"
                  mode="multiple"
                  options={jobOptions.map((job) => ({ value: job.jobId, label: job.title }))}
                  placeholder="全部已上架职位"
                  style={{ width: 280, maxWidth: 'calc(100vw - 168px)' }}
                  value={selectedJobIds}
                  onChange={(jobIds) => void load({ ...queryRef.current, jobIds, page: 1 })}
                />
              ) : null}
            </Space>
          )}
        >
          <Table
            rowKey="candidateId"
            loading={loading}
            dataSource={rows}
            columns={columns}
            locale={{ emptyText: emptyContent }}
            pagination={{ current: pageInfo.page, pageSize: pageInfo.pageSize, total: pageInfo.total, showSizeChanger: false, onChange: (page) => void load({ ...queryRef.current, page }) }}
            scroll={{ x: 'max-content' }}
            onChange={handleTableChange}
          />
        </Card>
      </Space>
      <TalentSearchResumeDrawer candidateId={detailCandidateId} onClose={() => setDetailCandidateId(undefined)} />
    </>
  );
}
