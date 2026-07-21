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
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Empty, Flex, Form, Input, Select, Skeleton, Space } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { PageSection } from './page-section';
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

export function CompanyWorkScheduleBoard({ canEdit }: CompanyWorkScheduleBoardProps) {
  const [form] = Form.useForm<WorkScheduleFormValues>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);

  const applySchedule = useCallback((workSchedule: CompanyWorkScheduleDto | null) => {
    form.setFieldsValue(workSchedule ?? {});
    setIsEmpty(workSchedule === null || Object.keys(workSchedule).length === 0);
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
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存工作时间失败，请检查填写内容后重试。'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Space className="enterprise-page-stack" direction="vertical" size={16} style={{ width: '100%' }}>
      <PageSection title="工作时间" description="维护对求职者公开的工作安排。" />
      {loading ? <Card><Skeleton active paragraph={{ rows: 4 }} /></Card> : null}
      {loadError ? <Alert type="error" showIcon message="工作时间加载失败" description={loadError} action={<Button size="small" onClick={() => void loadWorkSchedule()}>重新加载</Button>} /> : null}
      {saveError ? <Alert type="error" showIcon message="工作时间保存失败" description={saveError} /> : null}
      {!loading && !loadError ? (
        <Form form={form} layout="vertical" onFinish={canEdit ? saveWorkSchedule : undefined}>
          <Card title="工作安排">
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看工作时间" /> : null}
              {isEmpty ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂未设置工作时间" /> : null}
              <Flex gap={16} wrap>
                <Form.Item label="上班时间" name="workStartTime" rules={[{ validator: (_, value) => isFiveMinuteTime(value) ? Promise.resolve() : Promise.reject(new Error('请选择 5 分钟粒度的时间')) }]} style={{ minWidth: 208, marginBottom: 0 }}>
                  <Input type="time" step={companyWorkScheduleMinuteStep * 60} aria-label="上班时间" disabled={!canEdit} />
                </Form.Item>
                <Form.Item label="下班时间" name="workEndTime" rules={[{ validator: (_, value) => isFiveMinuteTime(value) ? Promise.resolve() : Promise.reject(new Error('请选择 5 分钟粒度的时间')) }]} style={{ minWidth: 208, marginBottom: 0 }}>
                  <Input type="time" step={companyWorkScheduleMinuteStep * 60} aria-label="下班时间" disabled={!canEdit} />
                </Form.Item>
              </Flex>
              <Flex gap={16} wrap>
                <Form.Item label="加班情况" name="overtimePolicy" style={{ minWidth: 208, marginBottom: 0 }}>
                  <Select allowClear options={[...companyOvertimePolicyOptions]} placeholder="请选择" disabled={!canEdit} />
                </Form.Item>
                <Form.Item label="休息时间" name="restSchedule" style={{ minWidth: 208, marginBottom: 0 }}>
                  <Select allowClear options={[...companyRestScheduleOptions]} placeholder="请选择" disabled={!canEdit} />
                </Form.Item>
              </Flex>
              {canEdit ? (
                <Flex justify="flex-end">
                  <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>保存工作时间</Button>
                </Flex>
              ) : null}
            </Space>
          </Card>
        </Form>
      ) : null}
    </Space>
  );
}
