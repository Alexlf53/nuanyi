import {
  Button,
  Checkbox,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Typography,
  type FormInstance,
} from 'antd';
import type { ReactNode } from 'react';

import type { EnterpriseJobRecord } from './jobs/job-management-adapter';
import {
  accessibilityTagOptions,
  educationRequirementOptions,
  experienceRequirementOptions,
  formatJobRegion,
  formatRichTextPreview,
  formatSalaryRange,
  jobDescriptionMaxLength,
  jobTitleMaxLength,
} from './jobs-management-board.config';
import { enterpriseJobSalaryMonthsOptions } from './jobs/job-management-adapter';
import type { JobEditorValues } from './jobs-management-board.config';

function JobEditorSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <Space className="enterprise-job-editor-section" direction="vertical" size={12}>
      <div className="enterprise-job-editor-section-header">
        <span className="enterprise-job-editor-section-accent" aria-hidden="true" />
        <Typography.Text strong className="enterprise-job-editor-section-title">
          {title}
        </Typography.Text>
      </div>
      <div className="enterprise-job-editor-section-body">
        {children}
      </div>
    </Space>
  );
}

export function JobEditorFormContent(input: {
  addressValidationMessage?: string;
  editorForm: FormInstance<JobEditorValues>;
  onOpenAddressSelector?: () => void;
  salaryNegotiable: boolean | undefined;
  selectedAddressRegionText?: string;
  selectedAddressSummary: string;
  onInsertTemplate: (template: string) => void;
  validateSalaryValue: (label: string, value: number | undefined) => Promise<void>;
  validateSalaryRangeMax: (value: number | undefined) => Promise<void>;
}) {
  return (
    <Form form={input.editorForm} layout="vertical" requiredMark={false}>
      <Form.Item name="jobId" hidden>
        <Input />
      </Form.Item>
      <JobEditorSection title="职位基础信息">
        <Form.Item
          label="职位标题"
          name="title"
          rules={[
            { required: true, message: '请输入职位标题' },
            { max: jobTitleMaxLength, message: '职位标题需在 14 个字以内' },
          ]}
        >
          <Input maxLength={jobTitleMaxLength} showCount placeholder="例如：客服专员" />
        </Form.Item>
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              label="经验要求"
              name="experienceRequirement"
              rules={[{ required: true, message: '请选择经验要求' }]}
            >
              <Select placeholder="请选择经验要求" options={experienceRequirementOptions} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="学历要求"
              name="educationRequirement"
              rules={[{ required: true, message: '请选择学历要求' }]}
            >
              <Select placeholder="请选择学历要求" options={educationRequirementOptions} />
            </Form.Item>
          </Col>
        </Row>
      </JobEditorSection>

      <JobEditorSection title="薪资信息">
        <Form.Item name="salaryNegotiable" valuePropName="checked" style={{ marginBottom: 4 }}>
          <Checkbox>薪资面议</Checkbox>
        </Form.Item>
        <Row gutter={16} align="top">
          <Col xs={24} md={8}>
            <Form.Item
              label="薪资范围"
              name={['salaryRange', 'min']}
              rules={[
                {
                  validator: (_, value: number | undefined) => input.validateSalaryValue('最低薪资', value),
                },
              ]}
            >
              <InputNumber
                disabled={input.salaryNegotiable}
                step={1000}
                placeholder="最低薪资"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item
              label=" "
              name={['salaryRange', 'max']}
              dependencies={[['salaryRange', 'min'], 'salaryNegotiable']}
              rules={[
                {
                  validator: (_, value: number | undefined) => input.validateSalaryRangeMax(value),
                },
              ]}
            >
              <InputNumber
                disabled={input.salaryNegotiable}
                step={1000}
                placeholder="最高薪资"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item
              label=" "
              name={['salaryRange', 'months']}
              rules={[
                {
                  validator: (_, value: number | undefined) => {
                    if (input.salaryNegotiable) {
                      return Promise.resolve();
                    }
                    return value ? Promise.resolve() : Promise.reject(new Error('请选择薪水月数'));
                  },
                },
              ]}
            >
              <Select
                disabled={input.salaryNegotiable}
                options={enterpriseJobSalaryMonthsOptions.map((value) => ({
                  label: `${value}薪`,
                  value,
                }))}
                placeholder="选择薪数"
              />
            </Form.Item>
          </Col>
        </Row>
      </JobEditorSection>

      <JobEditorSection title="地点信息">
        <Form.Item
          label="工作地址"
          validateStatus={input.addressValidationMessage ? 'error' : undefined}
          help={input.addressValidationMessage}
        >
          <div className="enterprise-job-address-summary-card">
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              <Typography.Text strong>{input.selectedAddressSummary}</Typography.Text>
              <Typography.Text type="secondary">
                {input.selectedAddressRegionText ?? '支持选择已有地址或新增地址'}
              </Typography.Text>
            </Space>
            <Button onClick={input.onOpenAddressSelector}>选择地址</Button>
          </div>
        </Form.Item>
      </JobEditorSection>

      <JobEditorSection title="详情信息">
        <Form.Item
          label="无障碍适配"
          name="accessibilityTags"
          rules={[
            {
              validator(_, value: string[] | undefined) {
                if ((value?.length ?? 0) > 3) {
                  return Promise.reject(new Error('无障碍适配最多选择 3 个标签'));
                }
                if (value?.some((item) => item.length > 6)) {
                  return Promise.reject(new Error('无障碍适配单个标签需在 6 个字以内'));
                }

                return Promise.resolve();
              },
            },
          ]}
        >
          <Select
            mode="multiple"
            maxCount={3}
            placeholder="请选择无障碍适配"
            options={accessibilityTagOptions}
          />
        </Form.Item>
        <Form.Item
          label="职位详情"
          name="description"
          rules={[
            { required: true, message: '请输入职位详情' },
            { max: jobDescriptionMaxLength, message: '职位详情需在 5000 字以内' },
          ]}
        >
          <RichTextDescriptionInput onInsertTemplate={input.onInsertTemplate} />
        </Form.Item>
      </JobEditorSection>
    </Form>
  );
}

export function JobDetailDrawerContent({
  detailJob,
}: {
  detailJob: EnterpriseJobRecord | undefined;
}) {
  if (!detailJob) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无职位详情" />;
  }

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <JobEditorSection title="职位基础信息">
        <div className="enterprise-job-detail-grid">
          <JobDetailField label="职位名称" value={detailJob.title} wide />
          <JobDetailField label="经验要求" value={detailJob.experienceRequirement ?? '不限'} />
          <JobDetailField label="学历要求" value={detailJob.educationRequirement ?? '不限'} />
        </div>
      </JobEditorSection>
      <JobEditorSection title="薪资信息">
        <div className="enterprise-job-detail-grid">
          <JobDetailField
            label="是否薪资面议"
            value={detailJob.salaryMode === 'negotiable' || detailJob.salaryNegotiable ? '是' : '否'}
          />
          <JobDetailField label="薪资范围" value={formatSalaryRange(detailJob)} />
        </div>
      </JobEditorSection>
      <JobEditorSection title="地点信息">
        <div className="enterprise-job-detail-grid">
          <JobDetailField label="工作城市" value={formatJobRegion(detailJob)} wide />
          <JobDetailField label="详细地址" value={detailJob.workAddress} wide />
        </div>
      </JobEditorSection>
      <JobEditorSection title="详情信息">
        <div className="enterprise-job-detail-grid">
          <JobDetailField
            label="无障碍适配"
            value={detailJob.accessibilityTags?.length ? detailJob.accessibilityTags.join('、') : '暂无'}
            wide
          />
          <JobDetailField
            label="职位详情"
            value={formatRichTextPreview(detailJob.description)}
            wide
            multiline
          />
        </div>
      </JobEditorSection>
    </Space>
  );
}

function RichTextDescriptionInput({
  value,
  onChange,
  onInsertTemplate,
}: {
  value?: string;
  onChange?: (value: string) => void;
  onInsertTemplate: (template: string) => void;
}) {
  return (
      <Space direction="vertical" size={8} style={{ width: '100%' }}>
      <Space size={8} wrap>
        <Button size="small" onClick={() => onInsertTemplate('【岗位职责】')}>
          岗位职责
        </Button>
        <Button size="small" onClick={() => onInsertTemplate('【任职要求】')}>
          任职要求
        </Button>
        <Button size="small" onClick={() => onInsertTemplate('【无障碍支持】')}>
          无障碍支持
        </Button>
      </Space>
      <Input.TextArea
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        rows={7}
        maxLength={jobDescriptionMaxLength}
        showCount
        placeholder="可按岗位职责、任职要求、无障碍支持分段填写"
      />
    </Space>
  );
}

function JobDetailField({
  label,
  value,
  wide,
  multiline,
}: {
  label: string;
  value: string;
  wide?: boolean;
  multiline?: boolean;
}) {
  return (
    <div className={wide ? 'enterprise-job-detail-field enterprise-job-detail-field-wide' : 'enterprise-job-detail-field'}>
      <Typography.Text type="secondary" className="enterprise-job-detail-label">
        {label}
      </Typography.Text>
      <Typography.Text className="enterprise-job-detail-value" style={{ whiteSpace: multiline ? 'pre-wrap' : undefined }}>
        {value}
      </Typography.Text>
    </div>
  );
}
