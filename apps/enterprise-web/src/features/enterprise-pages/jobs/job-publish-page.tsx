'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Card, Empty, Flex, Form, Result, Space, Typography, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { EnterpriseSession, StandardJobCatalogItemDto } from '@nuanyi/shared-kernel';

import {
  createEnterpriseJobSessionContext,
  enterpriseJobDefaultSalaryMonths,
  getEnterpriseJob,
  saveEnterpriseJobDraft,
  submitEnterpriseJobForReview,
  type EnterpriseJobRecord,
} from './job-management-adapter';
import {
  listEnterpriseStandardJobCatalogFromApi,
} from './job-api-client';
import { JobAddressPickerDialogs } from './job-address-picker';
import {
  createDefaultEnterpriseJobAddress,
  createEnterpriseJobAddressOption,
  createMockEnterpriseJobAddresses,
  buildEnterpriseJobAddressFromRecord,
  getEnterpriseJobAddressDetailText,
  getEnterpriseJobAddressSummary,
  mergeEnterpriseJobAddressOptions,
  type EnterpriseJobAddressCreateValues,
  type EnterpriseJobAddressOption,
} from './job-publish-address-book';
import {
  enterpriseJobCertificationRequiredMessage,
  resolveEnterpriseJobCertificationGate,
} from './job-management-auth';
import {
  JobEditorFormContent,
} from '../jobs-management-board.dialogs';
import {
  defaultRegisteredRegion,
} from '../company/company-onboarding-constants';
import {
  salaryMaxValue,
  toJobDraftInput,
  type JobEditorValues,
} from '../jobs-management-board.config';

const standardJobCatalogUnavailableMessage = '标准岗位选项暂不可用，请先手动填写职位标题。';
export function EnterpriseJobPublishPage(input: {
  mode: 'create' | 'edit';
  jobId?: string;
  session: EnterpriseSession;
}) {
  const router = useRouter();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [editorForm] = Form.useForm<JobEditorValues>();
  const [addressCreateForm] = Form.useForm<EnterpriseJobAddressCreateValues>();
  const salaryNegotiable = Form.useWatch('salaryNegotiable', editorForm);
  const sessionContext = useMemo(
    () => createEnterpriseJobSessionContext(input.session),
    [input.session],
  );
  const [canManageJobs, setCanManageJobs] = useState(false);
  const [certificationGateLoading, setCertificationGateLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(input.mode === 'edit');
  const [loadErrorMessage, setLoadErrorMessage] = useState<string>();
  const [editingJob, setEditingJob] = useState<EnterpriseJobRecord>();
  const [addressSelectorOpen, setAddressSelectorOpen] = useState(false);
  const [addressCreateOpen, setAddressCreateOpen] = useState(false);
  const [addressValidationMessage, setAddressValidationMessage] = useState<string>();
  const [addressOptions, setAddressOptions] = useState<EnterpriseJobAddressOption[]>(
    mergeEnterpriseJobAddressOptions(createMockEnterpriseJobAddresses()),
  );
  const [selectedAddress, setSelectedAddress] = useState<EnterpriseJobAddressOption | undefined>(
    createDefaultEnterpriseJobAddress(),
  );
  const [standardJobCatalogLoaded, setStandardJobCatalogLoaded] = useState(false);
  const [standardJobCatalogError, setStandardJobCatalogError] = useState<string>();
  const [standardJobCatalogOptions, setStandardJobCatalogOptions] = useState<StandardJobCatalogItemDto[]>([]);
  const [selectedStandardJobCode, setSelectedStandardJobCode] = useState<string>();
  const standardJobCatalogLoading = canManageJobs && !standardJobCatalogLoaded && !standardJobCatalogError;

  async function loadStandardJobCatalog() {
    try {
      setStandardJobCatalogLoaded(false);
      const items = await listEnterpriseStandardJobCatalogFromApi(undefined, sessionContext);
      setStandardJobCatalogOptions(items);
      setStandardJobCatalogError(undefined);
    } catch (error) {
      setStandardJobCatalogOptions([]);
      setStandardJobCatalogError(error instanceof Error ? error.message : '标准岗位选项暂不可用，请先手动填写职位标题');
    } finally {
      setStandardJobCatalogLoaded(true);
    }
  }

  useEffect(() => {
    let ignore = false;

    void resolveEnterpriseJobCertificationGate(input.session)
      .then((gate) => {
        if (!ignore) {
          setCanManageJobs(gate.canManageJobs);
        }
      })
      .catch(() => {
        if (!ignore) {
          setCanManageJobs(false);
        }
      })
      .finally(() => {
        if (!ignore) {
          setCertificationGateLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [input.session]);

  useEffect(() => {
    if (salaryNegotiable) {
      editorForm.setFieldsValue({
        salaryRange: undefined,
        salaryMin: undefined,
        salaryMax: undefined,
      });
      editorForm.setFields([
        { name: ['salaryRange', 'min'], errors: [] },
        { name: ['salaryRange', 'max'], errors: [] },
        { name: ['salaryRange', 'months'], errors: [] },
        { name: 'salaryMin', errors: [] },
        { name: 'salaryMax', errors: [] },
      ]);
    }
  }, [editorForm, salaryNegotiable]);

  useEffect(() => {
    if (certificationGateLoading) {
      return;
    }

    if (!canManageJobs) {
      return;
    }

    if (input.mode !== 'edit' || !input.jobId) {
      editorForm.setFieldsValue({
        jobId: undefined,
        regionPath: [...defaultRegisteredRegion],
        workAddress: createDefaultEnterpriseJobAddress().address,
        accessibilityTags: ['无障碍办公'],
        salaryNegotiable: false,
        salaryRange: { months: enterpriseJobDefaultSalaryMonths },
      });
      return;
    }

    let ignore = false;

    void getEnterpriseJob(input.jobId, sessionContext)
      .then((job) => {
        if (ignore) {
          return;
        }

        const currentAddress = buildEnterpriseJobAddressFromRecord(job);
        setEditingJob(job);
        setSelectedAddress(currentAddress);
        setAddressOptions((currentOptions) => mergeEnterpriseJobAddressOptions([currentAddress, ...currentOptions]));
        editorForm.setFieldsValue({
          jobId: job.jobId,
          title: job.title,
          standardJobCode: job.standardJobCode,
          standardJobName: job.standardJobName,
          regionPath: [job.province, job.city, job.district].filter(Boolean) as string[],
          salaryMode: job.salaryMode,
          salaryRange: job.salaryRange ?? (
            typeof job.salaryMin === 'number' && typeof job.salaryMax === 'number'
              ? { min: job.salaryMin, max: job.salaryMax, months: enterpriseJobDefaultSalaryMonths }
              : { months: enterpriseJobDefaultSalaryMonths }
          ),
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          salaryNegotiable: job.salaryNegotiable,
          workAddress: job.workAddress,
          description: job.description,
          experienceRequirement: job.experienceRequirement,
          educationRequirement: job.educationRequirement,
          accessibilityTags: job.accessibilityTags,
        });
        setSelectedStandardJobCode(job.standardJobCode);
        setLoadErrorMessage(undefined);
      })
      .catch((error) => {
        if (ignore) {
          return;
        }
        setLoadErrorMessage(error instanceof Error ? error.message : '职位详情暂不可用');
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [canManageJobs, certificationGateLoading, editorForm, input.jobId, input.mode, sessionContext]);

  useEffect(() => {
    if (certificationGateLoading || !canManageJobs) {
      return;
    }

    async function loadCatalogOnReady() {
      try {
        setStandardJobCatalogLoaded(false);
        const items = await listEnterpriseStandardJobCatalogFromApi(undefined, sessionContext);
        setStandardJobCatalogOptions(items);
        setStandardJobCatalogError(undefined);
      } catch (error) {
        setStandardJobCatalogOptions([]);
        setStandardJobCatalogError(error instanceof Error ? error.message : standardJobCatalogUnavailableMessage);
      } finally {
        setStandardJobCatalogLoaded(true);
      }
    }

    void loadCatalogOnReady();
  }, [canManageJobs, certificationGateLoading, sessionContext]);

  function applyAddress(address: EnterpriseJobAddressOption) {
    setSelectedAddress(address);
    setAddressValidationMessage(undefined);
    editorForm.setFieldsValue({
      regionPath: [address.province, address.city, address.district],
      workAddress: address.address,
    });
  }

  function insertDescriptionTemplate(template: string) {
    const currentValue = editorForm.getFieldValue('description')?.trim();
    editorForm.setFieldValue('description', currentValue ? `${currentValue}\n${template}` : template);
  }

  function handleSelectStandardJob(code: string | undefined) {
    setSelectedStandardJobCode(code);

    if (!code) {
      editorForm.setFieldsValue({
        standardJobCode: undefined,
        standardJobName: undefined,
      });
      messageApi.info('已清空标准岗位选择，仅移除当前选择，不会改动已填写的职位标题。');
      return;
    }

    const item = standardJobCatalogOptions.find((option) => option.code === code);
    if (item) {
      const currentTitle = editorForm.getFieldValue('title') as string | undefined;
      const currentStandardJobName = editorForm.getFieldValue('standardJobName') as string | undefined;
      const shouldSyncTitle = !currentTitle?.trim() || currentTitle === currentStandardJobName;
      editorForm.setFieldsValue({
        title: shouldSyncTitle ? item.name : currentTitle,
        standardJobCode: item.code,
        standardJobName: item.name,
      });
      if (!shouldSyncTitle) {
        messageApi.info('已更新标准岗位选择，当前职位标题保持您手动填写的内容。');
      }
      setStandardJobCatalogError(undefined);
      return;
    }

    setStandardJobCatalogError(standardJobCatalogUnavailableMessage);
  }

  function validateSalaryValue(label: string, value: number | undefined): Promise<void> {
    if (editorForm.getFieldValue('salaryNegotiable') === true) {
      return Promise.resolve();
    }
    if (value === undefined || value === null) {
      return Promise.reject(new Error(`请输入${label}，或勾选薪资面议`));
    }
    if (value < 0 || value > salaryMaxValue) {
      return Promise.reject(new Error(`${label}需在 0 到 999999 元之间`));
    }

    return Promise.resolve();
  }

  function validateSalaryRangeMax(value: number | undefined): Promise<void> {
    const salaryMin = editorForm.getFieldValue(['salaryRange', 'min']) as number | undefined;
    return validateSalaryValue('最高薪资', value)
      .then(() => {
        if (salaryNegotiable || salaryMin === undefined || salaryMin === null || value === undefined || value === null || value >= salaryMin) {
          return Promise.resolve();
        }

        return Promise.reject(new Error('最高薪资不能低于最低薪资'));
      });
  }

  function buildDraftValues(values: JobEditorValues): JobEditorValues {
    if (!selectedAddress) {
      setAddressValidationMessage('请选择工作地址');
      throw new Error('请选择工作地址');
    }

    return {
      ...values,
      regionPath: [selectedAddress.province, selectedAddress.city, selectedAddress.district],
      workAddress: selectedAddress.address,
    };
  }

  async function handleSaveDraft() {
    try {
      if (certificationGateLoading || !canManageJobs) {
        messageApi.warning(enterpriseJobCertificationRequiredMessage);
        return;
      }

      const values = await editorForm.validateFields();
      const draftValues = buildDraftValues(values);
      setSaving(true);
      await saveEnterpriseJobDraft(toJobDraftInput(draftValues, editingJob?.jobId), sessionContext);
      messageApi.success('草稿已保存');
      router.push('/jobs');
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitReview() {
    try {
      if (certificationGateLoading || !canManageJobs) {
        messageApi.warning(enterpriseJobCertificationRequiredMessage);
        return;
      }

      const values = await editorForm.validateFields();
      const draftValues = buildDraftValues(values);
      setSaving(true);
      const savedJob = await saveEnterpriseJobDraft(toJobDraftInput(draftValues, editingJob?.jobId), sessionContext);
      await submitEnterpriseJobForReview(savedJob.jobId, sessionContext);
      messageApi.success('已提交平台审核');
      router.push('/jobs');
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateAddress() {
    try {
      const values = await addressCreateForm.validateFields();
      const nextAddress = createEnterpriseJobAddressOption(values);
      setAddressOptions((currentOptions) => mergeEnterpriseJobAddressOptions([nextAddress, ...currentOptions]));
      applyAddress(nextAddress);
      setAddressCreateOpen(false);
      setAddressSelectorOpen(false);
      addressCreateForm.resetFields();
    } catch {
      // Ant Design owns field-level validation feedback.
    }
  }

  if (!certificationGateLoading && !canManageJobs) {
    return (
      <>
        {messageContextHolder}
        <Card>
          <Result
            status="warning"
            title={enterpriseJobCertificationRequiredMessage}
            extra={(
              <Space>
                <Button onClick={() => router.push('/jobs')}>返回职位列表</Button>
                <Button type="primary">
                  <Link href="/company">去企业认证</Link>
                </Button>
              </Space>
            )}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack enterprise-job-publish-page" direction="vertical" size={16} style={{ width: '100%' }}>
        <Card>
          <Flex justify="space-between" align="center" gap={16} wrap>
            <Space direction="vertical" size={2}>
              <h1 className="sr-only">{input.mode === 'edit' ? '编辑职位' : '发布职位'}</h1>
              <Typography.Text type="secondary">
                大表单已切换到独立页面流程，避免列表页弹窗套弹窗。
              </Typography.Text>
            </Space>
            <Button onClick={() => router.push('/jobs')}>返回职位列表</Button>
          </Flex>
        </Card>

        <Card>
          {certificationGateLoading || loading ? null : loadErrorMessage ? (
            <Empty
              description={loadErrorMessage}
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              <Button onClick={() => router.push('/jobs')}>返回职位列表</Button>
            </Empty>
          ) : (
            <Space direction="vertical" size={24} style={{ width: '100%' }}>
              <JobEditorFormContent
                addressValidationMessage={addressValidationMessage}
                editorForm={editorForm}
                onInsertTemplate={insertDescriptionTemplate}
                onOpenAddressSelector={() => setAddressSelectorOpen(true)}
                onRetryStandardJobsLoad={() => void loadStandardJobCatalog()}
                onSelectStandardJob={(code) => void handleSelectStandardJob(code)}
                salaryNegotiable={salaryNegotiable}
                selectedAddressRegionText={getEnterpriseJobAddressDetailText(selectedAddress)}
                selectedAddressSummary={getEnterpriseJobAddressSummary(selectedAddress)}
                standardJobCatalogError={standardJobCatalogError}
                standardJobCatalogLoading={standardJobCatalogLoading}
                standardJobCatalogOptions={standardJobCatalogOptions}
                standardJobSelectionCode={selectedStandardJobCode}
                validateSalaryValue={validateSalaryValue}
                validateSalaryRangeMax={validateSalaryRangeMax}
              />
            </Space>
          )}
        </Card>

        {!certificationGateLoading && !loading && !loadErrorMessage ? (
          <>
            <div className="enterprise-sticky-actions-spacer" aria-hidden="true" />
            <div className="enterprise-sticky-actions">
              <Flex justify="center" gap={12} wrap>
                <Button onClick={handleSaveDraft} loading={saving}>
                  保存草稿
                </Button>
                <Button type="primary" onClick={handleSubmitReview} loading={saving}>
                  提交审核
                </Button>
              </Flex>
            </div>
          </>
        ) : null}
      </Space>

      <JobAddressPickerDialogs
        addressCreateForm={addressCreateForm}
        addressCreateOpen={addressCreateOpen}
        addressSelectorOpen={addressSelectorOpen}
        addresses={addressOptions}
        selectedAddress={selectedAddress}
        onCancelCreateAddress={() => setAddressCreateOpen(false)}
        onCancelSelectAddress={() => setAddressSelectorOpen(false)}
        onCreateAddress={() => setAddressCreateOpen(true)}
        onSubmitCreateAddress={() => void handleCreateAddress()}
        onUseAddress={(address) => {
          applyAddress(address);
          setAddressSelectorOpen(false);
        }}
      />
    </>
  );
}
