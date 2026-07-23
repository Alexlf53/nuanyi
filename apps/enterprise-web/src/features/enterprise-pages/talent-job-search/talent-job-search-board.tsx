'use client';

import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Form, Input, Select, Space, Table, Tag, Tabs, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useRef, useState } from 'react';

import { formatEnterpriseJobTime } from '../jobs/job-mapper';
import { useEnterpriseListRequestSequence } from '../list-request-sequence';
import { searchEnterpriseTalentByJob } from './talent-job-search-api';
import type { TalentJobSearchQuery, TalentJobSearchRecord } from './talent-job-search-contract';

const initialQuery: TalentJobSearchQuery = { sort: 'match', page: 1, pageSize: 10 };

export function TalentJobSearchBoard() {
  const [form] = Form.useForm<Pick<TalentJobSearchQuery, 'keyword'>>();
  const [rows, setRows] = useState<TalentJobSearchRecord[]>([]);
  const [jobOptions, setJobOptions] = useState<Array<{ jobId: string; title: string; updatedAt: string }>>([]);
  const [activeJobId, setActiveJobId] = useState<string>();
  const [sort, setSort] = useState<TalentJobSearchQuery['sort']>('match');
  const queryRef = useRef<TalentJobSearchQuery>(initialQuery);
  const [pageInfo, setPageInfo] = useState({ page: 1, pageSize: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();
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
    { title: '匹配度', dataIndex: 'matchScore', key: 'matchScore', render: (value?: number) => value === undefined ? '未提供' : value },
    { title: '简历更新时间', key: 'updatedAt', render: (_, row) => formatEnterpriseJobTime(row.updatedAt) },
  ];

  const emptyContent = loading
    ? <Empty description="正在加载人才匹配" />
    : errorMessage
      ? <Empty description={errorMessage} />
      : jobOptions.length === 0
        ? <Empty description="暂无已上架职位"><Button href="/jobs">前往职位管理</Button></Empty>
        : <Empty description="暂无匹配人才" />;

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <Card title="按职位搜索">
          <Form
            form={form}
            layout="inline"
            onFinish={(values) => void load({ ...queryRef.current, ...values, page: 1 })}
          >
            <Form.Item name="keyword" label="关键词">
              <Input placeholder="搜索候选人或职位" allowClear />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>查询</Button>
            </Form.Item>
            <Form.Item>
              <Button icon={<ReloadOutlined />} onClick={() => { form.resetFields(); void load(initialQuery); }}>重置</Button>
            </Form.Item>
            <Form.Item label="排序">
              <Select
                value={sort}
                options={[{ label: '匹配度排序', value: 'match' }, { label: '简历更新时间', value: 'updated_at' }]}
                onChange={(nextSort) => void load({ ...queryRef.current, sort: nextSort, page: 1 })}
              />
            </Form.Item>
          </Form>
        </Card>
        <Card title="已上架职位">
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
          />
        </Card>
      </Space>
    </>
  );
}
