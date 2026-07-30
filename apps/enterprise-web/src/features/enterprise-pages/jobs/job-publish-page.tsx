'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Card, Empty, Flex, Form, Result, Space, message } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { EnterpriseSession, JobCatalogLeafSearchItemDto, JobCatalogTreeDto } from '@nuanyi/shared-kernel';

import {
  createEnterpriseJobSessionContext,
  enterpriseJobDefaultSalaryMonths,
  deleteEnterpriseJobAddress,
  getEnterpriseJob,
  listEnterpriseJobAddresses,
  saveEnterpriseJobDraft,
  saveEnterpriseJobAddress,
  submitEnterpriseJobForReview,
  type EnterpriseJobRecord,
} from './job-management-adapter';
import { getEnterpriseJobCatalogTreeFromApi, searchEnterpriseJobCatalogLeavesFromApi } from './job-api-client';
import { buildJobCatalogCascaderOptions, findJobCatalogLeaf, findJobCatalogPath } from './job-catalog-picker';
import { JobAddressPickerDialogs } from './job-address-picker';
import {
  buildEnterpriseJobAddressFromRecord,
  getDefaultEnterpriseJobAddress,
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
  salaryMaxValue,
  toJobDraftInput,
  type JobEditorValues,
} from '../jobs-management-board.config';

const jobCatalogUnavailableMessage = '职位库暂不可用，请稍后重试。';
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
  const [editingAddressId, setEditingAddressId] = useState<string>();
  const [addressValidationMessage, setAddressValidationMessage] = useState<string>();
  const [addressOptions, setAddressOptions] = useState<EnterpriseJobAddressOption[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<EnterpriseJobAddressOption>();
  const [jobCatalogLoaded, setJobCatalogLoaded] = useState(false);
  const [jobCatalogError, setJobCatalogError] = useState<string>();
  const [jobCatalogTree, setJobCatalogTree] = useState<JobCatalogTreeDto>();
  const [jobCatalogPath, setJobCatalogPath] = useState<string[] | null>();
  const [jobCatalogSearchLoading, setJobCatalogSearchLoading] = useState(false);
  const [jobCatalogSearchOptions, setJobCatalogSearchOptions] = useState<JobCatalogLeafSearchItemDto[]>([]);
  const jobCatalogSearchRequestId = useRef(0);
  const jobCatalogLoading = canManageJobs && !jobCatalogLoaded && !jobCatalogError;
  const legacyJobCatalog = input.mode === 'edit' && Boolean(editingJob) && !editingJob?.jobCatalogLeafId;
  const jobCatalogOptions = useMemo(
    () => jobCatalogTree ? buildJobCatalogCascaderOptions(jobCatalogTree) : [],
    [jobCatalogTree],
  );
  const selectedJobCatalogPath = jobCatalogPath === undefined
    ? (editingJob?.jobCatalogLeafId && jobCatalogTree
      ? findJobCatalogPath(jobCatalogTree, editingJob.jobCatalogLeafId)
      : undefined)
    : jobCatalogPath ?? undefined;
  const selectedJobCatalogLeafId = selectedJobCatalogPath?.at(-1);
  const selectedJobCatalogLabel = jobCatalogTree && selectedJobCatalogLeafId
    ? findJobCatalogLeaf(jobCatalogTree, selectedJobCatalogLeafId)?.name
    : undefined;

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
      let ignore = false;

      void listEnterpriseJobAddresses(sessionContext)
        .then((addresses) => {
          if (ignore) {
            return;
          }
          const defaultAddress = getDefaultEnterpriseJobAddress(addresses);
          setSelectedAddress(defaultAddress);
          setAddressOptions(addresses);
          editorForm.setFieldsValue({
            jobId: undefined,
            regionPath: defaultAddress ? [defaultAddress.province, defaultAddress.city, defaultAddress.district] : undefined,
            workAddress: defaultAddress?.address,
            accessibilityTags: ['无障碍办公'],
            salaryNegotiable: false,
            salaryRange: { months: enterpriseJobDefaultSalaryMonths },
          });
        })
        .catch((error) => {
          if (!ignore) {
            setLoadErrorMessage(error instanceof Error ? error.message : '工作地址暂不可用');
          }
        });

      return () => {
        ignore = true;
      };
    }

    let ignore = false;

    void Promise.all([
      getEnterpriseJob(input.jobId, sessionContext),
      listEnterpriseJobAddresses(sessionContext),
    ])
      .then(([job, addresses]) => {
        if (ignore) {
          return;
        }

        const currentAddress = buildEnterpriseJobAddressFromRecord(job);
        setEditingJob(job);
        setSelectedAddress(currentAddress);
        setAddressOptions(mergeEnterpriseJobAddressOptions([currentAddress, ...addresses]));
        editorForm.setFieldsValue({
          jobId: job.jobId,
          title: job.title,
          jobCatalogLeafId: job.jobCatalogLeafId,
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

    let ignore = false;
    void getEnterpriseJobCatalogTreeFromApi(sessionContext)
      .then((tree) => {
        if (!ignore) {
          setJobCatalogTree(tree);
          setJobCatalogError(undefined);
        }
      })
      .catch((error) => {
        if (!ignore) {
          setJobCatalogTree(undefined);
          setJobCatalogError(error instanceof Error ? error.message : jobCatalogUnavailableMessage);
        }
      })
      .finally(() => {
        if (!ignore) {
          setJobCatalogLoaded(true);
        }
      });

    return () => {
      ignore = true;
    };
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
    const currentValue = editorForm.getFieldValue('description') ?? '';
    const separator = currentValue && !currentValue.endsWith('\n') ? '\n' : '';
    editorForm.setFieldValue('description', `${currentValue}${separator}${template}\n`);
  }

  function selectJobCatalogLeaf(leafId: string) {
    const tree = jobCatalogTree;
    if (!tree) {
      return;
    }
    const leaf = findJobCatalogLeaf(tree, leafId);
    if (!leaf) {
      return;
    }
    editorForm.setFieldsValue({ jobCatalogLeafId: leaf.id, title: leaf.name });
    setJobCatalogPath(findJobCatalogPath(tree, leaf.id));
    setJobCatalogError(undefined);
  }

  function clearJobCatalogSelection() {
    editorForm.setFieldsValue({ jobCatalogLeafId: undefined, title: undefined });
    setJobCatalogPath(null);
  }

  async function searchJobCatalogLeaves(keyword: string) {
    const normalizedKeyword = keyword.trim();
    if (!normalizedKeyword) {
      jobCatalogSearchRequestId.current += 1;
      setJobCatalogSearchOptions([]);
      return;
    }
    const requestId = jobCatalogSearchRequestId.current + 1;
    jobCatalogSearchRequestId.current = requestId;
    setJobCatalogSearchLoading(true);
    try {
      const result = await searchEnterpriseJobCatalogLeavesFromApi(normalizedKeyword, sessionContext);
      if (requestId === jobCatalogSearchRequestId.current) {
        setJobCatalogSearchOptions(result.items);
      }
    } catch (error) {
      if (requestId === jobCatalogSearchRequestId.current) {
        setJobCatalogSearchOptions([]);
        setJobCatalogError(error instanceof Error ? error.message : jobCatalogUnavailableMessage);
      }
    } finally {
      if (requestId === jobCatalogSearchRequestId.current) {
        setJobCatalogSearchLoading(false);
      }
    }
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

  function buildDraftValues(values: JobEditorValues): JobEditorValues | null {
    if (!selectedAddress) {
      setAddressValidationMessage('请选择工作地址');
      return null;
    }

    const selectedJobCatalog = jobCatalogTree && values.jobCatalogLeafId
      ? findJobCatalogLeaf(jobCatalogTree, values.jobCatalogLeafId)
      : undefined;

    return {
      ...values,
      title: selectedJobCatalog?.name ?? values.title,
      regionPath: [selectedAddress.province, selectedAddress.city, selectedAddress.district],
      workAddress: selectedAddress.address,
    };
  }

  async function handleSaveDraft() {
    if (certificationGateLoading || !canManageJobs) {
      messageApi.warning(enterpriseJobCertificationRequiredMessage);
      return;
    }

    const values = await editorForm.validateFields().catch(() => null);
    if (!values) {
      return;
    }
    const draftValues = buildDraftValues(values);
    if (!draftValues) {
      return;
    }

    try {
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
    if (certificationGateLoading || !canManageJobs) {
      messageApi.warning(enterpriseJobCertificationRequiredMessage);
      return;
    }

    const values = await editorForm.validateFields().catch(() => null);
    if (!values) {
      return;
    }
    const draftValues = buildDraftValues(values);
    if (!draftValues) {
      return;
    }

    try {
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
    const values = await addressCreateForm.validateFields().catch(() => undefined);
    if (!values) {
      return;
    }

    try {
      const nextAddress = await saveEnterpriseJobAddress(values, editingAddressId, sessionContext);
      setAddressOptions((currentOptions) => editingAddressId
        ? currentOptions.map((address) => address.id === editingAddressId ? nextAddress : address)
        : mergeEnterpriseJobAddressOptions([nextAddress, ...currentOptions]));
      applyAddress(nextAddress);
      setAddressCreateOpen(false);
      setAddressSelectorOpen(false);
      setEditingAddressId(undefined);
      addressCreateForm.resetFields();
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
    }
  }

  async function handleDeleteAddress(address: EnterpriseJobAddressOption) {
    try {
      await deleteEnterpriseJobAddress(address.id, sessionContext);
      setAddressOptions((currentOptions) => currentOptions.filter((option) => option.id !== address.id));
      if (selectedAddress?.id === address.id) {
        setSelectedAddress(undefined);
        editorForm.setFieldsValue({ regionPath: undefined, workAddress: undefined });
      }
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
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
                  <Link href="/company">去公司认证</Link>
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
          <h1 className="sr-only">{input.mode === 'edit' ? '编辑职位' : '发布职位'}</h1>
          {certificationGateLoading || loading ? null : loadErrorMessage ? (
            <Empty
              description={loadErrorMessage}
              image={Empty.PRESENTED_IMAGE_DEFAULT}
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
                jobCatalogError={jobCatalogError}
                jobCatalogLoading={jobCatalogLoading}
                jobCatalogOptions={jobCatalogOptions}
                jobCatalogPath={selectedJobCatalogPath}
                jobCatalogSearchLoading={jobCatalogSearchLoading}
                jobCatalogSearchOptions={jobCatalogSearchOptions}
                jobCatalogSelectedLabel={selectedJobCatalogLabel}
                legacyJobCatalog={legacyJobCatalog}
                onJobCatalogInputChange={clearJobCatalogSelection}
                onSearchJobCatalogLeaves={(keyword) => void searchJobCatalogLeaves(keyword)}
                onSelectJobCatalogLeaf={selectJobCatalogLeaf}
                salaryNegotiable={salaryNegotiable}
                selectedAddressRegionText={getEnterpriseJobAddressDetailText(selectedAddress)}
                selectedAddressSummary={getEnterpriseJobAddressSummary(selectedAddress)}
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
        editingAddress={Boolean(editingAddressId)}
        onCancelCreateAddress={() => {
          setAddressCreateOpen(false);
          setEditingAddressId(undefined);
          addressCreateForm.resetFields();
        }}
        onCancelSelectAddress={() => setAddressSelectorOpen(false)}
        onCreateAddress={() => {
          setEditingAddressId(undefined);
          addressCreateForm.resetFields();
          setAddressCreateOpen(true);
        }}
        onEditAddress={(address) => {
          setEditingAddressId(address.id);
          addressCreateForm.setFieldsValue({
            label: address.label,
            regionPath: [address.province, address.city, address.district],
            address: address.address,
          });
          setAddressSelectorOpen(false);
          setAddressCreateOpen(true);
        }}
        onDeleteAddress={(address) => void handleDeleteAddress(address)}
        onSubmitCreateAddress={() => void handleCreateAddress()}
        onUseAddress={(address) => {
          applyAddress(address);
          setAddressSelectorOpen(false);
        }}
      />
    </>
  );
}
