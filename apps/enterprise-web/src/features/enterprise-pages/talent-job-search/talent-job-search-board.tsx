'use client';

import { Button, Card, Descriptions, Drawer, Empty, Form, Input, Space, Table, Tag, Tabs, message } from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import { useEffect, useRef, useState } from 'react';
import { EnterprisePermissionCode, type EnterpriseSession } from '@nuanyi/shared-kernel';

import { formatEnterpriseJobTime } from '../jobs/job-mapper';
import { useEnterpriseListRequestSequence } from '../list-request-sequence';
import { addEnterpriseTalentByJobShortlist, getEnterpriseTalentByJobDetail, searchEnterpriseTalentByJob } from './talent-job-search-api';
import type { TalentJobSearchDetail, TalentJobSearchQuery, TalentJobSearchRecord } from './talent-job-search-contract';

const initialQuery: TalentJobSearchQuery = { sort: 'match', page: 1, pageSize: 10 };

export function TalentJobSearchBoard({ session }: { session: EnterpriseSession }) {
  const [form] = Form.useForm<Pick<TalentJobSearchQuery, 'keyword'>>();
  const [rows, setRows] = useState<TalentJobSearchRecord[]>([]);
  const [jobOptions, setJobOptions] = useState<Array<{ jobId: string; title: string; updatedAt: string }>>([]);
  const [activeJobId, setActiveJobId] = useState<string>();
  const [sort, setSort] = useState<TalentJobSearchQuery['sort']>('match');
  const queryRef = useRef<TalentJobSearchQuery>(initialQuery);
  const [pageInfo, setPageInfo] = useState({ page: 1, pageSize: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string>();
  const [detail, setDetail] = useState<TalentJobSearchDetail>();
  const detailRequestIdRef = useRef(0);
  const shortlistRequestIdsRef = useRef(new Map<string, number>());
  const [shortlistLoading, setShortlistLoading] = useState<Record<string, boolean>>({});
  const [shortlistErrors, setShortlistErrors] = useState<Record<string, string | undefined>>({});
  const [messageApi, messageContextHolder] = message.useMessage();
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();
  const canShortlist = session.permissions.includes(EnterprisePermissionCode.TalentShortlist);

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

  function invalidateShortlistRequests() {
    shortlistRequestIdsRef.current.forEach((requestId, candidateId) => {
      shortlistRequestIdsRef.current.set(candidateId, requestId + 1);
    });
  }

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void load(initialQuery);
    });
    return () => {
      active = false;
      invalidate();
      invalidateShortlistRequests();
    };
  }, []);

  async function openDetail(candidateId: string) {
    const requestId = detailRequestIdRef.current + 1;
    detailRequestIdRef.current = requestId;
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError(undefined);
    setDetail(undefined);
    try {
      const nextDetail = await getEnterpriseTalentByJobDetail(candidateId);
      if (detailRequestIdRef.current !== requestId) return;
      setDetail(nextDetail);
    } catch (error) {
      if (detailRequestIdRef.current !== requestId) return;
      const text = error instanceof Error ? error.message : '简历详情暂不可用，请稍后重试';
      setDetailError(text);
      messageApi.error(text);
    } finally {
      if (detailRequestIdRef.current === requestId) setDetailLoading(false);
    }
  }

  function closeDetail() {
    detailRequestIdRef.current += 1;
    setDetailOpen(false);
    setDetailLoading(false);
    setDetail(undefined);
    setDetailError(undefined);
  }

  async function addToShortlist(candidateId: string) {
    if (!canShortlist || shortlistLoading[candidateId]) return;
    const requestId = (shortlistRequestIdsRef.current.get(candidateId) ?? 0) + 1;
    shortlistRequestIdsRef.current.set(candidateId, requestId);
    setShortlistLoading((current) => ({ ...current, [candidateId]: true }));
    setShortlistErrors((current) => ({ ...current, [candidateId]: undefined }));
    try {
      const writeResult = await addEnterpriseTalentByJobShortlist(candidateId);
      if (shortlistRequestIdsRef.current.get(candidateId) !== requestId) return;
      if (writeResult.shortlist.candidateId !== candidateId) throw new Error('待定状态写入异常，请稍后重试。');
      setRows((current) => current.map((row) => row.candidateId === candidateId ? { ...row, shortlisted: true } : row));
    } catch (error) {
      if (shortlistRequestIdsRef.current.get(candidateId) !== requestId) return;
      const text = error instanceof Error ? error.message : '加入待定失败，请稍后重试。';
      setShortlistErrors((current) => ({ ...current, [candidateId]: text }));
      messageApi.error(text);
    } finally {
      if (shortlistRequestIdsRef.current.get(candidateId) === requestId) {
        setShortlistLoading((current) => ({ ...current, [candidateId]: false }));
      }
    }
  }

  const columns: ColumnsType<TalentJobSearchRecord> = [
    { title: '候选人', dataIndex: 'candidateName', key: 'candidateName' },
    { title: '学历', dataIndex: 'highestEducation', key: 'highestEducation' },
    { title: '工作年限', dataIndex: 'workYears', key: 'workYears' },
    { title: '期望薪资', dataIndex: 'expectedSalary', key: 'expectedSalary' },
    { title: '所在城市', dataIndex: 'city', key: 'city' },
    {
      title: '匹配方式',
      key: 'matchType',
      render: (_, row) => row.matchType === 'exact'
        ? <Tag color="green">精确匹配</Tag>
        : row.matchType === 'expanded' ? <Tag>扩展匹配</Tag> : '未提供',
    },
    {
      title: '匹配度',
      dataIndex: 'matchScore',
      key: 'matchScore',
      sorter: true,
      sortOrder: sort === 'match' ? 'descend' : null,
      render: (value?: number) => value === undefined ? '未提供' : value,
    },
    {
      title: '简历更新时间',
      key: 'updatedAt',
      sorter: true,
      sortOrder: sort === 'updated_at' ? 'descend' : null,
      render: (_, row) => formatEnterpriseJobTime(row.updatedAt),
    },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 144,
      render: (_, row) => (
        <Space size={8}>
          <Button type="link" onClick={() => void openDetail(row.candidateId)}>查看简历</Button>
          {canShortlist ? (
            row.shortlisted ? <Tag color="blue">已加入待定</Tag> : (
              <Button
                type="link"
                loading={shortlistLoading[row.candidateId]}
                disabled={shortlistLoading[row.candidateId]}
                onClick={() => void addToShortlist(row.candidateId)}
              >
                加入待定
              </Button>
            )
          ) : null}
          {shortlistErrors[row.candidateId] ? <span role="alert">{shortlistErrors[row.candidateId]}</span> : null}
        </Space>
      ),
    },
  ];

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
      <Drawer title="简历详情" open={detailOpen} onClose={closeDetail} loading={detailLoading} width={760}>
        {detailError ? <Empty description={detailError} /> : detail ? (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="候选人">{detail.candidateName ?? '未命名候选人'}</Descriptions.Item>
            <Descriptions.Item label="学历">{detail.highestEducation ?? '未填写'}</Descriptions.Item>
            <Descriptions.Item label="工作年限">{detail.workYears ?? '未填写'}</Descriptions.Item>
            <Descriptions.Item label="期望职位">{detail.expectedPosition ?? '未填写'}</Descriptions.Item>
            <Descriptions.Item label="期望薪资">{detail.expectedSalary ?? '未填写'}</Descriptions.Item>
            <Descriptions.Item label="技能">{detail.skills.join('、') || '未填写'}</Descriptions.Item>
            <Descriptions.Item label="匹配职位">{detail.matchingJobs.map((job) => `${job.title}（${job.matchType === 'exact' ? '精确匹配' : '扩展匹配'}）`).join('、') || '未填写'}</Descriptions.Item>
          </Descriptions>
        ) : <Empty description="暂无简历详情" />}
      </Drawer>
    </>
  );
}
