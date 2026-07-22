'use client';

import { EyeOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Empty, Form, InputNumber, Select, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { getEnterpriseCandidate, createEnterpriseCandidateSessionContext } from '../candidates/candidate-management-adapter';
import { useEnterpriseListRequestSequence } from '../list-request-sequence';
import { searchEnterpriseTalentByKeyword } from './talent-keyword-search-api';
import type { TalentKeywordSearchQuery, TalentKeywordSearchRecord } from './talent-keyword-search-contract';

const workYears = ['应届生', '1年以内', '1-3年', '3-5年', '5-10年', '10年以上'];
const education = ['初中及以下', '高中/中专', '大专', '本科', '硕士', '博士'];
const disabilityTypes = ['视力残疾', '听力残疾', '言语残疾', '肢体残疾', '智力残疾', '精神残疾', '多重残疾'];
const disabilityLevels = ['一级', '二级', '三级', '四级'];

export function TalentKeywordSearchBoard({ session }: { session: EnterpriseSession }) {
  const [form] = Form.useForm<TalentKeywordSearchQuery>();
  const [rows, setRows] = useState<TalentKeywordSearchRecord[]>([]);
  const [query, setQuery] = useState<TalentKeywordSearchQuery>({ sort: 'match', page: 1, pageSize: 10 });
  const queryRef = useRef(query);
  const [pageInfo, setPageInfo] = useState({ page: 1, pageSize: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [detail, setDetail] = useState<Awaited<ReturnType<typeof getEnterpriseCandidate>>>();
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [messageApi, messageContextHolder] = message.useMessage();
  const sessionContext = useMemo(() => createEnterpriseCandidateSessionContext(session), [session]);
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();

  async function load(nextQuery: TalentKeywordSearchQuery) {
    const requestId = beginRequest();
    queryRef.current = nextQuery;
    setQuery(nextQuery);
    setLoading(true);
    setErrorMessage(undefined);
    try {
      const result = await searchEnterpriseTalentByKeyword(nextQuery);
      if (!isLatestRequest(requestId)) return;
      setRows(result.items);
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
    } catch (error) {
      if (!isLatestRequest(requestId)) return;
      const text = error instanceof Error ? error.message : '人才搜索暂不可用，请稍后重试';
      setRows([]); setPageInfo((current) => ({ ...current, total: 0 })); setErrorMessage(text); messageApi.error(text);
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void load({ sort: 'match', page: 1, pageSize: 10 }); });
    return () => { active = false; invalidate(); };
  }, [sessionContext]);

  async function openDetail(candidateId: string) {
    setDetailOpen(true); setDetailLoading(true); setDetail(undefined);
    try { setDetail(await getEnterpriseCandidate(candidateId, sessionContext)); }
    catch (error) { messageApi.error(error instanceof Error ? error.message : '简历详情暂不可用，请稍后重试'); }
    finally { setDetailLoading(false); }
  }

  const columns: ColumnsType<TalentKeywordSearchRecord> = [
    { title: '候选人', dataIndex: 'candidateName', key: 'candidateName' },
    { title: '学历', dataIndex: 'highestEducation', key: 'highestEducation' },
    { title: '工作年限', dataIndex: 'workYears', key: 'workYears' },
    { title: '期望薪资', dataIndex: 'expectedSalary', key: 'expectedSalary' },
    { title: '匹配度', key: 'matchScore', render: (_, row) => <Tag color="blue">{row.matchScore}</Tag> },
    { title: '简历更新时间', dataIndex: 'updatedAt', key: 'updatedAt' },
    { title: '操作', key: 'actions', render: (_, row) => <Button type="link" icon={<EyeOutlined />} onClick={() => void openDetail(row.candidateId)}>查看简历</Button> },
  ];

  return <>
    {messageContextHolder}
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <Card title="按关键词搜索">
        <Form form={form} layout="vertical" onFinish={(values) => void load({ ...values, sort: queryRef.current.sort ?? 'match', page: 1, pageSize: 10 })}>
          <Space wrap align="start">
            <Form.Item label="工作年限" name="workYears"><Select mode="multiple" options={workYears.map((value) => ({ label: value, value }))} style={{ width: 180 }} /></Form.Item>
            <Form.Item label="学历" name="education"><Select mode="multiple" options={education.map((value) => ({ label: value, value }))} style={{ width: 180 }} /></Form.Item>
            <Form.Item label="学校名称" name="schools"><Select mode="tags" style={{ width: 220 }} /></Form.Item>
            <Form.Item label="专业" name="majors"><Select mode="tags" style={{ width: 180 }} /></Form.Item>
            <Form.Item label="残疾类别" name="disabilityTypes"><Select mode="multiple" options={disabilityTypes.map((value) => ({ label: value, value }))} style={{ width: 180 }} /></Form.Item>
            <Form.Item label="残疾等级" name="disabilityLevels"><Select mode="multiple" options={disabilityLevels.map((value) => ({ label: value, value }))} style={{ width: 150 }} /></Form.Item>
            <Form.Item label="技能" name="skills"><Select mode="tags" style={{ width: 180 }} /></Form.Item>
            <Form.Item label="就职公司" name="companies"><Select mode="tags" style={{ width: 180 }} /></Form.Item>
            <Form.Item label="期望薪资区间" style={{ width: 220 }}><Space><Form.Item name="salaryMin" noStyle><InputNumber min={0} placeholder="最低" /></Form.Item><Form.Item name="salaryMax" noStyle><InputNumber min={0} placeholder="最高" /></Form.Item></Space></Form.Item>
          </Space>
          <Space><Button type="primary" htmlType="submit" icon={<SearchOutlined />}>查询</Button><Button icon={<ReloadOutlined />} onClick={() => { form.resetFields(); void load({ sort: 'match', page: 1, pageSize: 10 }); }}>重置</Button><Select value={query.sort} options={[{ label: '匹配度排序', value: 'match' }, { label: '简历更新时间', value: 'updated_at' }]} onChange={(sort) => void load({ ...queryRef.current, sort, page: 1 })} /></Space>
        </Form>
      </Card>
      <Card title="人才搜索结果"><Table rowKey="candidateId" loading={loading} dataSource={rows} columns={columns} locale={{ emptyText: <Empty description={errorMessage ?? '暂无符合条件的人才'} /> }} pagination={{ current: pageInfo.page, pageSize: pageInfo.pageSize, total: pageInfo.total, showSizeChanger: false, onChange: (page) => void load({ ...queryRef.current, page }) }} /></Card>
    </Space>
    <Drawer title={<Typography.Text strong>简历详情</Typography.Text>} open={detailOpen} onClose={() => setDetailOpen(false)} width={760} loading={detailLoading}><Typography.Paragraph>{detail ? `${detail.candidateName} · ${detail.expectedPosition}` : '暂无简历详情'}</Typography.Paragraph></Drawer>
  </>;
}
