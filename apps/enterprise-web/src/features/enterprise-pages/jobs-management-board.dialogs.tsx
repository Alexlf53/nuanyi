import {
  Button,
  Col,
  Empty,
  Form,
  Input,
  Row,
  Select,
  Space,
  Typography,
  type FormInstance,
} from 'antd';
import type { StandardJobCatalogItemDto } from '@nuanyi/shared-kernel';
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
import type { JobEditorValues } from './jobs-management-board.config';
import { JobAddressPickerField } from './jobs/job-address-picker';
import { JobSalaryRangeFields } from './jobs/job-salary-range-fields';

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
  onSelectStandardJob?: (code: string | undefined) => void;
  onRetryStandardJobsLoad?: () => void;
  onOpenAddressSelector?: () => void;
  salaryNegotiable: boolean | undefined;
  selectedAddressRegionText?: string;
  selectedAddressSummary: string;
  standardJobCatalogError?: string;
  standardJobCatalogLoading?: boolean;
  standardJobCatalogOptions?: StandardJobCatalogItemDto[];
  standardJobSelectionCode?: string;
  onInsertTemplate: (template: string) => void;
  validateSalaryValue: (label: string, value: number | undefined) => Promise<void>;
  validateSalaryRangeMax: (value: number | undefined) => Promise<void>;
}) {
  const standardJobCatalogEmptyText = input.standardJobCatalogLoading
    ? '标准岗位加载中...'
    : '未找到符合条件的标准岗位，可继续手动填写职位标题';
  const currentStandardJobCode = input.editorForm.getFieldValue('standardJobCode') as string | undefined;
  const currentStandardJobName = input.editorForm.getFieldValue('standardJobName') as string | undefined;
  const standardJobCatalogOptions = input.standardJobCatalogOptions?.map((item) => ({
    label: `${item.name} · ${item.category}`,
    value: item.code,
  })) ?? [];

  if (
    currentStandardJobCode
    && currentStandardJobName
    && !standardJobCatalogOptions.some((item) => item.value === currentStandardJobCode)
  ) {
    standardJobCatalogOptions.unshift({
      label: `${currentStandardJobName} · 已选标准岗位`,
      value: currentStandardJobCode,
    });
  }

  return (
    <Form form={input.editorForm} layout="vertical" requiredMark={false}>
      <Form.Item name="jobId" hidden>
        <Input />
      </Form.Item>
      <Form.Item name="standardJobCode" hidden>
        <Input />
      </Form.Item>
      <Form.Item name="standardJobName" hidden>
        <Input />
      </Form.Item>
      <JobEditorSection title="职位基础信息">
        <Form.Item label="标准岗位">
          <Space direction="vertical" size={4} style={{ width: '100%' }}>
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="输入关键词搜索标准岗位，未命中也可手动填写标题"
              loading={input.standardJobCatalogLoading}
              notFoundContent={standardJobCatalogEmptyText}
              value={input.standardJobSelectionCode}
              options={standardJobCatalogOptions}
              onChange={(value) => input.onSelectStandardJob?.(value)}
            />
            <Typography.Text type="secondary">
              选择后会自动带入职位标题，后续仍可手动修改；清空标准岗位选择只会移除当前选择，不会改动已填写的职位标题。
            </Typography.Text>
            {input.standardJobCatalogError ? (
              <Space size={8} wrap>
                <Typography.Text type="danger">
                  {input.standardJobCatalogError}
                </Typography.Text>
                <Button size="small" type="link" onClick={input.onRetryStandardJobsLoad}>
                  重试加载标准岗位
                </Button>
              </Space>
            ) : null}
          </Space>
        </Form.Item>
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
        <JobSalaryRangeFields
          salaryNegotiable={input.salaryNegotiable}
          validateSalaryValue={input.validateSalaryValue}
          validateSalaryRangeMax={input.validateSalaryRangeMax}
        />
      </JobEditorSection>

      <JobEditorSection title="地点信息">
        <JobAddressPickerField
          addressValidationMessage={input.addressValidationMessage}
          onOpenAddressSelector={input.onOpenAddressSelector}
          selectedAddressRegionText={input.selectedAddressRegionText}
          selectedAddressSummary={input.selectedAddressSummary}
        />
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
      {detailJob.auditStatus === 'rejected' && detailJob.rejectReason ? (
        <JobEditorSection title="审核驳回说明">
          <JobDetailField label="驳回原因" value={detailJob.rejectReason} wide multiline />
        </JobEditorSection>
      ) : null}
        <JobEditorSection title="职位基础信息">
          <div className="enterprise-job-detail-grid">
            <JobDetailField label="职位名称" value={detailJob.title} wide />
            <JobDetailField label="经验要求" value={detailJob.experienceRequirement ?? '不限'} />
            <JobDetailField label="学历要求" value={detailJob.educationRequirement ?? '不限'} />
            <JobDetailField label="最后更新" value={detailJob.updatedAt} wide />
            <JobDetailField label="收到简历" value={`${detailJob.applications} 份`} />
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
