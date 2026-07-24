'use client';

import { SaveOutlined } from '@ant-design/icons';
import type {
  CompanyWorkScheduleDto,
  UpdateCompanyWorkScheduleRequestDto,
} from '@nuanyi/shared-kernel';
import {
  companyOvertimePolicyOptions,
  companyRestScheduleOptions,
  companyWorkScheduleMinuteStep,
} from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Divider, Flex, Form, message, Skeleton, Space, Typography } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { notifyCompanyContentCompletionChanged } from './company/company-content-completion-events';
import { getCompanyProfileContent, updateCompanyProfileContent } from './company/company-profile-content-api-adapter';

interface WorkScheduleFormValues {
  workStartTime?: string;
  workEndTime?: string;
  overtimePolicy?: CompanyWorkScheduleDto['overtimePolicy'];
  restSchedule?: CompanyWorkScheduleDto['restSchedule'];
}

function isFiveMinuteTime(value: string | undefined) {
  return !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value) && Number(value.slice(-2)) % companyWorkScheduleMinuteStep === 0;
}

interface CompanyWorkScheduleBoardProps {
  canEdit: boolean;
}

interface TimePickerFieldProps {
  ariaLabel: string;
  value?: string;
  initialPickerValue: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

function TimePickerField({ ariaLabel, value, initialPickerValue, disabled, onChange }: TimePickerFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function openPicker() {
    const input = inputRef.current;
    if (!input) return;
    input.value = value ?? initialPickerValue;
    input.showPicker();
  }

  return (
    <div className="enterprise-time-picker-field">
      <button type="button" className="enterprise-time-picker-trigger" aria-label={ariaLabel} disabled={disabled} onClick={openPicker}>
        {value ?? '--:--'}
      </button>
      <input
        ref={inputRef}
        className="enterprise-time-picker-native"
        type="time"
        step={companyWorkScheduleMinuteStep * 60}
        tabIndex={-1}
        aria-hidden="true"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export function CompanyWorkScheduleBoard({ canEdit }: CompanyWorkScheduleBoardProps) {
  const [form] = Form.useForm<WorkScheduleFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const workStartTime = Form.useWatch('workStartTime', form);
  const workEndTime = Form.useWatch('workEndTime', form);
  const overtimePolicy = Form.useWatch('overtimePolicy', form);
  const restSchedule = Form.useWatch('restSchedule', form);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const applySchedule = useCallback((workSchedule: CompanyWorkScheduleDto | null) => {
    form.setFieldsValue(workSchedule ?? {});
  }, [form]);

  async function loadWorkSchedule() {
    setLoading(true);
    setLoadError(undefined);
    try {
      applySchedule((await getCompanyProfileContent()).workSchedule);
    } catch (error) {
      setLoadError(toEnterpriseApiErrorMessage(error, '工作时间加载失败，请稍后重试。'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    void getCompanyProfileContent()
      .then((content) => {
        if (active) {
          applySchedule(content.workSchedule);
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(toEnterpriseApiErrorMessage(error, '工作时间加载失败，请稍后重试。'));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [applySchedule]);

  async function saveWorkSchedule(values: WorkScheduleFormValues) {
    if (Boolean(values.workStartTime) !== Boolean(values.workEndTime)) {
      setSaveError('请完整填写上班和下班时间。');
      return;
    }
    if (!isFiveMinuteTime(values.workStartTime) || !isFiveMinuteTime(values.workEndTime)) {
      setSaveError('请选择 5 分钟粒度的工作时间。');
      return;
    }

    const workSchedule: UpdateCompanyWorkScheduleRequestDto = {
      workStartTime: values.workStartTime || null,
      workEndTime: values.workEndTime || null,
      overtimePolicy: values.overtimePolicy ?? null,
      restSchedule: values.restSchedule ?? null,
    };
    const isBlank = Object.values(workSchedule).every((value) => value === null);

    setSaving(true);
    setSaveError(undefined);
    try {
      const content = await updateCompanyProfileContent(
        { workSchedule: isBlank ? null : workSchedule },
        '保存工作时间失败，请检查填写内容后重试。',
      );
      applySchedule(content.workSchedule);
      notifyCompanyContentCompletionChanged('work-schedule');
      messageApi.success('工作时间已保存。');
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存工作时间失败，请检查填写内容后重试。'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Space className="enterprise-page-stack enterprise-company-content-stack" direction="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      {loading ? <Card><Skeleton active paragraph={{ rows: 4 }} /></Card> : null}
      {loadError ? <Alert type="error" showIcon message="工作时间加载失败" description={loadError} action={<Button size="small" onClick={() => void loadWorkSchedule()}>重新加载</Button>} /> : null}
      {saveError ? <Alert type="error" showIcon message="工作时间保存失败" description={saveError} /> : null}
      {!loading && !loadError ? (
        <Form form={form} layout="vertical" onFinish={canEdit ? saveWorkSchedule : undefined}>
          <Card className="enterprise-company-content-card" title="工作安排">
            <div className="enterprise-company-content-scroll">
              <Space direction="vertical" size={16} style={{ width: '100%' }}>
                {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看工作时间" /> : null}
                <section className="enterprise-company-choice-section">
                  <Typography.Text className="enterprise-company-choice-heading">工作时间</Typography.Text>
                  <div className="enterprise-company-choice-content">
                    <Flex align="center" className="enterprise-work-time-fields" gap={10}>
                      <Form.Item name="workStartTime" hidden>
                        <input />
                      </Form.Item>
                      <TimePickerField ariaLabel="上班时间" value={workStartTime} initialPickerValue="09:00" disabled={!canEdit} onChange={(value) => form.setFieldValue('workStartTime', value)} />
                      <span aria-hidden="true">至</span>
                      <Form.Item name="workEndTime" hidden>
                        <input />
                      </Form.Item>
                      <TimePickerField ariaLabel="下班时间" value={workEndTime} initialPickerValue="18:00" disabled={!canEdit} onChange={(value) => form.setFieldValue('workEndTime', value)} />
                      <Form.Item name="overtimePolicy" hidden><input /></Form.Item>
                      <Form.Item name="restSchedule" hidden><input /></Form.Item>
                    </Flex>
                  </div>
                </section>
                <Divider className="enterprise-company-choice-divider" />
                <section className="enterprise-company-choice-section">
                  <Typography.Text className="enterprise-company-choice-heading">加班情况</Typography.Text>
                  <Space wrap size={[12, 12]} className="enterprise-company-choice-content" style={{ display: 'flex' }}>
                    {companyOvertimePolicyOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`enterprise-company-choice${overtimePolicy === option.value ? ' is-selected' : ''}`}
                        aria-pressed={overtimePolicy === option.value}
                        disabled={!canEdit}
                        onClick={() => form.setFieldValue('overtimePolicy', option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </Space>
                </section>
                <Divider className="enterprise-company-choice-divider" />
                <section className="enterprise-company-choice-section">
                  <Typography.Text className="enterprise-company-choice-heading">休息时间</Typography.Text>
                  <Space wrap size={[12, 12]} className="enterprise-company-choice-content" style={{ display: 'flex' }}>
                    {companyRestScheduleOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`enterprise-company-choice${restSchedule === option.value ? ' is-selected' : ''}`}
                        aria-pressed={restSchedule === option.value}
                        disabled={!canEdit}
                        onClick={() => form.setFieldValue('restSchedule', option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </Space>
                </section>
              </Space>
            </div>
            {canEdit ? <div className="enterprise-company-action-footer"><Flex justify="flex-end"><Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>保存</Button></Flex></div> : null}
          </Card>
        </Form>
      ) : null}
    </Space>
  );
}
