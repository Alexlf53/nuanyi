'use client';

import { DeleteOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Empty, Flex, Form, Input, Skeleton, Space } from 'antd';

import {
  createCompanyOnboardingSessionContext,
  getCompanyBenefits,
  saveCompanyBenefits,
} from './company/company-onboarding-api-adapter';
import { PageSection } from './page-section';

interface CompanyBenefitsFormValues {
  companyBenefits: string[];
}

export function CompanyBenefitsBoard({ session }: { session: EnterpriseSession }) {
  const [form] = Form.useForm<CompanyBenefitsFormValues>();
  const sessionContext = useMemo(() => createCompanyOnboardingSessionContext(session), [session]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const loadBenefits = useCallback(async () => {
    setLoading(true);
    setLoadError(undefined);
    try {
      const companyBenefits = await getCompanyBenefits(sessionContext);
      form.setFieldsValue({ companyBenefits });
    } catch (error) {
      setLoadError(getReadableCompanyBenefitsError(error, '公司福利暂不可用，请稍后重试'));
    } finally {
      setLoading(false);
    }
  }, [form, sessionContext]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadBenefits();
    });
  }, [loadBenefits]);

  async function handleSave(values: CompanyBenefitsFormValues) {
    setSaving(true);
    setSaveError(undefined);
    try {
      const companyBenefits = await saveCompanyBenefits(
        values.companyBenefits.map((benefit) => benefit.trim()),
        sessionContext,
      );
      form.setFieldsValue({ companyBenefits });
    } catch (error) {
      setSaveError(getReadableCompanyBenefitsError(error, '保存公司福利失败，请稍后重试'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="公司福利"
        description="维护对外展示的员工福利与保障信息。"
      />
      {loading ? <Card><Skeleton active paragraph={{ rows: 5 }} /></Card> : null}
      {loadError ? (
        <Alert
          type="error"
          showIcon
          title="公司福利加载失败"
          description={loadError}
          action={<Button size="small" onClick={() => void loadBenefits()}>重新加载</Button>}
        />
      ) : null}
      {saveError ? (
        <Alert
          type="error"
          showIcon
          title="公司福利保存失败"
          description={saveError}
        />
      ) : null}
      {!loading && !loadError ? (
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Card title="福利项目">
            <Form.List name="companyBenefits">
              {(fields, { add, remove }) => (
                <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                  {fields.length === 0 ? (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂未设置公司福利">
                      <Button icon={<PlusOutlined />} onClick={() => add()}>
                        添加福利
                      </Button>
                    </Empty>
                  ) : null}
                  {fields.map((field) => (
                    <Flex key={field.key} align="flex-start" gap={8}>
                      <Form.Item
                        {...field}
                        rules={[{ required: true, whitespace: true, message: '请输入福利内容' }]}
                        style={{ flex: 1, marginBottom: 0 }}
                      >
                        <Input placeholder="例如：五险一金" maxLength={50} />
                      </Form.Item>
                      <Button danger icon={<DeleteOutlined />} aria-label="删除福利" onClick={() => remove(field.name)} />
                    </Flex>
                  ))}
                  {fields.length > 0 ? (
                    <Button icon={<PlusOutlined />} onClick={() => add()}>
                      添加福利
                    </Button>
                  ) : null}
                  <Flex justify="flex-end">
                    <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
                      保存福利
                    </Button>
                  </Flex>
                </Space>
              )}
            </Form.List>
          </Card>
        </Form>
      ) : null}
    </Space>
  );
}

function getReadableCompanyBenefitsError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim() ? error.message : fallback;
}
