'use client';

import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  RiskAction,
  RiskDispositionConclusion,
  RiskLevel,
  RiskObjectType,
  RiskScenario,
  RiskStatus,
  type RiskRecordDto,
  type RiskRuleDto,
} from '@nuanyi/shared-kernel';
import { Alert, Button, Card, Descriptions, Empty, Form, Input, Modal, Select, Space, Switch, Table, Tabs, Tag, Typography, message } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminInlineLoadingState } from '../shared/admin-loading-state';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import {
  createRiskRule,
  fetchRiskEvent,
  fetchRiskEvents,
  fetchRiskRules,
  getRiskErrorMessage,
  saveRiskDisposition,
  setRiskRuleEnabled,
  updateRiskRule,
  type RiskDispositionInput,
  type RiskEventList,
  type RiskRuleInput,
} from './admin-risk-client';

const { Text } = Typography;

const defaultEvents: RiskEventList = {
  items: [],
  pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 },
};

const objectTypeLabels: Record<RiskObjectType, string> = {
  [RiskObjectType.Account]: '账号',
  [RiskObjectType.Company]: '公司',
  [RiskObjectType.Job]: '职位',
  [RiskObjectType.Application]: '投递',
  [RiskObjectType.Resume]: '简历',
  [RiskObjectType.DisabilityCertification]: '残疾证',
};

const scenarioLabels: Record<RiskScenario, string> = {
  [RiskScenario.IdentityMismatch]: '身份信息不一致',
  [RiskScenario.DuplicateSubmission]: '重复提交',
  [RiskScenario.ProhibitedContent]: '违规内容',
  [RiskScenario.BlacklistHit]: '黑名单命中',
  [RiskScenario.ManualReport]: '人工上报',
};

const levelLabels: Record<RiskLevel, string> = {
  [RiskLevel.None]: '无风险',
  [RiskLevel.Low]: '低风险',
  [RiskLevel.High]: '高风险',
};

const statusLabels: Record<RiskStatus, string> = {
  [RiskStatus.Open]: '待处置',
  [RiskStatus.Processing]: '处理中',
  [RiskStatus.Resolved]: '已确认',
  [RiskStatus.Dismissed]: '已排除',
};

const actionLabels: Record<RiskAction, string> = {
  [RiskAction.Tag]: '标记',
  [RiskAction.Block]: '拦截',
  [RiskAction.Review]: '人工复核',
  [RiskAction.Allow]: '放行',
  [RiskAction.Blacklist]: '加入黑名单',
};

const objectTypeOptions = Object.values(RiskObjectType).map((value) => ({ value, label: objectTypeLabels[value] }));
const scenarioOptions = Object.values(RiskScenario).map((value) => ({ value, label: scenarioLabels[value] }));
const levelOptions = Object.values(RiskLevel).map((value) => ({ value, label: levelLabels[value] }));
const actionOptions = Object.values(RiskAction).map((value) => ({ value, label: actionLabels[value] }));

function formatDateTime(value: string) {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? value : new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(timestamp);
}

function riskStatusTag(status: RiskStatus) {
  const color = status === RiskStatus.Resolved ? 'green' : status === RiskStatus.Dismissed ? 'default' : status === RiskStatus.Processing ? 'blue' : 'gold';
  return <Tag color={color}>{statusLabels[status]}</Tag>;
}

function riskLevelTag(level: RiskLevel) {
  return <Tag color={level === RiskLevel.High ? 'red' : level === RiskLevel.Low ? 'gold' : 'default'}>{levelLabels[level]}</Tag>;
}

function getDispositionStatusOptions(currentStatus: RiskStatus) {
  return Object.values(RiskStatus)
    .filter((status) => status !== RiskStatus.Open && status !== currentStatus)
    .map((value) => ({ value, label: statusLabels[value] }));
}

type RuleFormValues = RiskRuleInput & { code?: string };

export function RiskPage() {
  const [messageApi, contextHolder] = message.useMessage();
  const [events, setEvents] = useState<RiskEventList>(defaultEvents);
  const [eventLoading, setEventLoading] = useState(true);
  const [eventError, setEventError] = useState<string | null>(null);
  const [rules, setRules] = useState<RiskRuleDto[]>([]);
  const [ruleLoading, setRuleLoading] = useState(false);
  const [ruleError, setRuleError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('events');
  const [selectedEvent, setSelectedEvent] = useState<RiskRecordDto | null>(null);
  const [eventDetailOpen, setEventDetailOpen] = useState(false);
  const [eventDetailLoading, setEventDetailLoading] = useState(false);
  const [eventDetailError, setEventDetailError] = useState<string | null>(null);
  const [eventSubmitting, setEventSubmitting] = useState(false);
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RiskRuleDto | null>(null);
  const [ruleSubmitting, setRuleSubmitting] = useState(false);
  const [ruleSwitchingId, setRuleSwitchingId] = useState('');
  const [dispositionForm] = Form.useForm<RiskDispositionInput>();
  const [ruleForm] = Form.useForm<RuleFormValues>();

  const loadEvents = useCallback(async (page = events.pagination.page, pageSize = events.pagination.pageSize) => {
    setEventLoading(true);
    setEventError(null);
    try {
      setEvents(await fetchRiskEvents(page, pageSize));
    } catch (error) {
      setEvents({
        items: [],
        pagination: { ...events.pagination, page, pageSize, totalItems: 0, totalPages: 0 },
      });
      setEventError(getRiskErrorMessage(error, '风险事件列表加载失败，请稍后重试'));
    } finally {
      setEventLoading(false);
    }
  }, [events.pagination.page, events.pagination.pageSize]);

  const loadRules = useCallback(async () => {
    setRuleLoading(true);
    setRuleError(null);
    try {
      setRules(await fetchRiskRules());
    } catch (error) {
      setRules([]);
      setRuleError(getRiskErrorMessage(error, '风险规则列表加载失败，请稍后重试'));
    } finally {
      setRuleLoading(false);
    }
  }, []);

  useEffect(() => { void loadEvents(defaultEvents.pagination.page, defaultEvents.pagination.pageSize); }, [loadEvents]);
  useEffect(() => { if (activeTab === 'rules') void loadRules(); }, [activeTab, loadRules]);

  const eventColumns = useMemo<ColumnsType<RiskRecordDto>>(() => [
    { title: '风险对象', dataIndex: 'objectId', render: (value, record) => <Space direction="vertical" size={0}><Text strong>{value}</Text><Text type="secondary">{objectTypeLabels[record.objectType]}</Text></Space> },
    { title: '风险场景', dataIndex: 'scenario', render: (value: RiskScenario) => scenarioLabels[value] },
    { title: '风险等级', dataIndex: 'level', render: (value: RiskLevel) => riskLevelTag(value) },
    { title: '处置状态', dataIndex: 'status', render: (value: RiskStatus) => riskStatusTag(value) },
    { title: '发生时间', dataIndex: 'createdAt', render: formatDateTime },
    { title: '操作', key: 'actions', render: (_, record) => <AdminTableActionRow><AdminTableActionButton onClick={() => void openEventDetail(record.riskId)}>查看及处置</AdminTableActionButton></AdminTableActionRow> },
  ], []);

  const ruleColumns = useMemo<ColumnsType<RiskRuleDto>>(() => [
    { title: '规则编码', dataIndex: 'code' },
    { title: '规则名称', dataIndex: 'name' },
    { title: '对象 / 场景', key: 'scope', render: (_, record) => `${objectTypeLabels[record.objectType]} / ${scenarioLabels[record.scenario]}` },
    { title: '等级 / 动作', key: 'action', render: (_, record) => <Space>{riskLevelTag(record.level)}<Text>{record.action ? actionLabels[record.action] : '未设置'}</Text></Space> },
    { title: '状态', dataIndex: 'enabled', render: (enabled, record) => <Switch checked={enabled} loading={ruleSwitchingId === record.ruleId} onChange={(next) => void toggleRule(record, next)} /> },
    { title: '操作', key: 'actions', render: (_, record) => <AdminTableActionRow><AdminTableActionButton onClick={() => openRuleModal(record)}>编辑</AdminTableActionButton></AdminTableActionRow> },
  ], [ruleSwitchingId]);

  async function openEventDetail(riskId: string) {
    setEventDetailOpen(true);
    setEventDetailLoading(true);
    setSelectedEvent(null);
    setEventDetailError(null);
    dispositionForm.resetFields();
    try {
      const event = await fetchRiskEvent(riskId);
      setSelectedEvent(event);
      if (event.status === RiskStatus.Open) {
        dispositionForm.setFieldsValue({ status: RiskStatus.Processing });
      }
    } catch (error) {
      setEventDetailError(getRiskErrorMessage(error, '风险事件详情加载失败，请稍后重试'));
    } finally {
      setEventDetailLoading(false);
    }
  }

  async function submitDisposition() {
    if (!selectedEvent) return;
    const values = await dispositionForm.validateFields();
    setEventSubmitting(true);
    try {
      await saveRiskDisposition(selectedEvent.riskId, values);
      messageApi.success('风险事件处置已保存');
      setEventDetailOpen(false);
      await loadEvents();
    } catch (error) {
      messageApi.error(getRiskErrorMessage(error, '风险事件处置保存失败，请稍后重试'));
    } finally {
      setEventSubmitting(false);
    }
  }

  function openRuleModal(rule?: RiskRuleDto) {
    setEditingRule(rule ?? null);
    ruleForm.resetFields();
    ruleForm.setFieldsValue(rule ? { name: rule.name, objectType: rule.objectType, scenario: rule.scenario, level: rule.level, action: rule.action } : { level: RiskLevel.Low });
    setRuleModalOpen(true);
  }

  async function submitRule() {
    const values = await ruleForm.validateFields();
    setRuleSubmitting(true);
    try {
      if (editingRule) {
        await updateRiskRule(editingRule.ruleId, values);
      } else {
        await createRiskRule(values as Required<Pick<RiskRuleInput, 'code'>> & RiskRuleInput);
      }
      messageApi.success(editingRule ? '风险规则已保存' : '风险规则已创建');
      setRuleModalOpen(false);
      await loadRules();
    } catch (error) {
      messageApi.error(getRiskErrorMessage(error, editingRule ? '风险规则保存失败，请稍后重试' : '风险规则创建失败，请稍后重试'));
    } finally {
      setRuleSubmitting(false);
    }
  }

  async function toggleRule(rule: RiskRuleDto, enabled: boolean) {
    setRuleSwitchingId(rule.ruleId);
    try {
      await setRiskRuleEnabled(rule.ruleId, enabled);
      messageApi.success(enabled ? '风险规则已启用' : '风险规则已停用');
      await loadRules();
    } catch (error) {
      messageApi.error(getRiskErrorMessage(error, '风险规则状态更新失败，请稍后重试'));
    } finally {
      setRuleSwitchingId('');
    }
  }

  const eventsContent = (
    <Card title="风险事件" extra={<Button icon={<ReloadOutlined />} loading={eventLoading} onClick={() => void loadEvents()}>重新加载</Button>}>
      {eventError ? <Alert type="error" showIcon message={eventError} action={<Button size="small" onClick={() => void loadEvents()}>重新加载</Button>} style={{ marginBottom: 16 }} /> : null}
      {eventLoading && events.items.length === 0 && !eventError ? <AdminInlineLoadingState title="正在加载风险事件" description="正在读取服务端风险事件和分页数据。" /> : null}
      <Table
        columns={eventColumns}
        dataSource={events.items}
        rowKey="riskId"
        loading={eventLoading}
        locale={{ emptyText: eventError ? '风险事件加载失败，请重新加载。' : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无风险事件" /> }}
        pagination={{ current: events.pagination.page, pageSize: events.pagination.pageSize, total: events.pagination.totalItems, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        onChange={(pagination: TablePaginationConfig) => void loadEvents(pagination.current ?? 1, pagination.pageSize ?? events.pagination.pageSize)}
      />
    </Card>
  );

  const rulesContent = (
    <Card title="风险规则" extra={<Space><Button icon={<ReloadOutlined />} loading={ruleLoading} onClick={() => void loadRules()}>重新加载</Button><Button type="primary" icon={<PlusOutlined />} onClick={() => openRuleModal()}>新增规则</Button></Space>}>
      {ruleError ? <Alert type="error" showIcon message={ruleError} action={<Button size="small" onClick={() => void loadRules()}>重新加载</Button>} style={{ marginBottom: 16 }} /> : null}
      <Table columns={ruleColumns} dataSource={rules} rowKey="ruleId" loading={ruleLoading} locale={{ emptyText: ruleError ? '风险规则加载失败，请重新加载。' : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无风险规则" /> }} pagination={false} />
    </Card>
  );

  return (
    <AdminPageShell>
      {contextHolder}
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={[{ key: 'events', label: '风险事件', children: eventsContent }, { key: 'rules', label: '规则配置', children: rulesContent }]} />
      <Modal title="风险事件详情与人工处置" open={eventDetailOpen} onCancel={() => setEventDetailOpen(false)} onOk={() => void submitDisposition()} okText="保存处置" cancelText="取消" confirmLoading={eventSubmitting} okButtonProps={{ disabled: !selectedEvent || selectedEvent.status === RiskStatus.Resolved || selectedEvent.status === RiskStatus.Dismissed }}>
        {eventDetailLoading ? <AdminInlineLoadingState title="正在加载风险事件详情" description="" /> : null}
        {eventDetailError ? <Alert type="error" showIcon message={eventDetailError} /> : null}
        {selectedEvent ? <Space direction="vertical" size={16} style={{ width: '100%' }}><Descriptions bordered size="small" column={1}><Descriptions.Item label="风险对象">{selectedEvent.objectId}</Descriptions.Item><Descriptions.Item label="对象类型">{objectTypeLabels[selectedEvent.objectType]}</Descriptions.Item><Descriptions.Item label="风险场景">{scenarioLabels[selectedEvent.scenario]}</Descriptions.Item><Descriptions.Item label="风险等级">{riskLevelTag(selectedEvent.level)}</Descriptions.Item><Descriptions.Item label="当前状态">{riskStatusTag(selectedEvent.status)}</Descriptions.Item><Descriptions.Item label="触发原因">{selectedEvent.reason || '-'}</Descriptions.Item></Descriptions>{selectedEvent.status !== RiskStatus.Resolved && selectedEvent.status !== RiskStatus.Dismissed ? <Form form={dispositionForm} layout="vertical"><Form.Item label="处置状态" name="status" rules={[{ required: true, message: '请选择处置状态' }]}><Select options={getDispositionStatusOptions(selectedEvent.status)} onChange={() => dispositionForm.setFieldValue('conclusion', undefined)} /></Form.Item><Form.Item noStyle shouldUpdate={(previous, current) => previous.status !== current.status}>{({ getFieldValue }) => { const status = getFieldValue('status') as RiskStatus; return <>{status === RiskStatus.Resolved ? <Form.Item label="处置结论" name="conclusion" rules={[{ required: true, message: '请选择处置结论' }]}><Select options={[{ value: RiskDispositionConclusion.Confirmed, label: '确认风险' }]} /></Form.Item> : null}{status === RiskStatus.Dismissed ? <Form.Item label="处置结论" name="conclusion" rules={[{ required: true, message: '请选择处置结论' }]}><Select options={[{ value: RiskDispositionConclusion.Dismissed, label: '排除风险' }]} /></Form.Item> : null}</>; }}</Form.Item><Form.Item label="处置动作" name="action"><Select allowClear options={actionOptions} /></Form.Item><Form.Item label="处置备注" name="note"><Input.TextArea rows={3} maxLength={500} /></Form.Item></Form> : <Alert type="info" showIcon message="该风险事件已完成处置，不能再次修改。" />}</Space> : null}
      </Modal>
      <Modal title={editingRule ? `编辑规则：${editingRule.name}` : '新增风险规则'} open={ruleModalOpen} onCancel={() => setRuleModalOpen(false)} onOk={() => void submitRule()} okText="保存" cancelText="取消" confirmLoading={ruleSubmitting}>
        <Form form={ruleForm} layout="vertical"><Form.Item label="规则编码" name="code" rules={editingRule ? [] : [{ required: true, message: '请输入规则编码' }]}><Input disabled={Boolean(editingRule)} /></Form.Item><Form.Item label="规则名称" name="name" rules={[{ required: true, message: '请输入规则名称' }]}><Input /></Form.Item><Form.Item label="对象类型" name="objectType" rules={[{ required: true, message: '请选择对象类型' }]}><Select options={objectTypeOptions} /></Form.Item><Form.Item label="风险场景" name="scenario" rules={[{ required: true, message: '请选择风险场景' }]}><Select options={scenarioOptions} /></Form.Item><Form.Item label="风险等级" name="level" rules={[{ required: true, message: '请选择风险等级' }]}><Select options={levelOptions} /></Form.Item><Form.Item label="处置动作" name="action"><Select allowClear options={actionOptions} /></Form.Item></Form>
      </Modal>
    </AdminPageShell>
  );
}
