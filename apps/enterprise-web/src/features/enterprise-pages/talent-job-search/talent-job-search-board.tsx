'use client';

import { Button, Card, Empty, Form, Input, Space, Table, Tag, Tabs, message } from 'antd';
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

const talentJobMatchTypeMeta = {
  exact_leaf: { color: 'green', label: '三级职位匹配' },
  same_level_2: { color: 'blue', label: '二级职位匹配' },
  same_level_1: { color: 'default', label: '一级职位匹配' },
} satisfies Record<NonNullable<TalentJobSearchRecord['matchType']>, { color: string; label: string }>;

export function renderTalentJobMatchType(matchType: TalentJobSearchRecord['matchType']) {
  if (!matchType) return '未提供';
  const meta = talentJobMatchTypeMeta[matchType];
  return <Tag color={meta.color}>{meta.label}</Tag>;
}

export function createTalentJobSearchColumns(input: {
  sort: TalentJobSearchQuery['sort'];
  onOpenDetail: (candidateId: string) => void;
}): ColumnsType<TalentJobSearchRecord> {
  return [
    { title: '候选人', dataIndex: 'candidateName', key: 'candidateName' },
    { title: '学历', dataIndex: 'highestEducation', key: 'highestEducation' },
    { title: '工作年限', dataIndex: 'workYears', key: 'workYears' },
    { title: '期望薪资', dataIndex: 'expectedSalary', key: 'expectedSalary' },
    { title: '所在城市', dataIndex: 'city', key: 'city' },
    {
      title: '匹配方式',
      key: 'matchType',
      render: (_, row) => renderTalentJobMatchType(row.matchType),
    },
    {
      title: '匹配度',
      dataIndex: 'matchScore',
      key: 'matchScore',
      sorter: true,
      sortOrder: input.sort === 'match' ? 'descend' : null,
      render: (value?: number) => value === undefined ? '未提供' : value,
    },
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
  const [activeJobId, setActiveJobId] = useState<string>();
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
        jobId: result.activeJobId ?? nextQuery.jobId,
        sort: result.activeSort,
      };
      setRows(result.items);
      setJobOptions(result.jobOptions);
      setActiveJobId(result.activeJobId ?? nextQuery.jobId);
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
        <Card className="enterprise-list-card" title="已上架职位">
          {jobOptions.length > 0 ? (
            <Tabs
              activeKey={activeJobId}
              items={jobOptions.map((job) => ({ key: job.jobId, label: job.title }))}
              onChange={(jobId) => void load({ ...queryRef.current, jobId, page: 1 })}
            />
          ) : null}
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
