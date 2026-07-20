'use client';

import { SaveOutlined } from '@ant-design/icons';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Empty, Flex, Form, Input, Skeleton, Space } from 'antd';

import {
  createCompanyOnboardingSessionContext,
  getCompanyTalentDevelopment,
  saveCompanyTalentDevelopment,
} from './company/company-onboarding-api-adapter';
import { PageSection } from './page-section';

interface CompanyTalentDevelopmentFormValues {
  talentDevelopment: string;
}

export function CompanyTalentDevelopmentBoard({ session }: { session: EnterpriseSession }) {
  const [form] = Form.useForm<CompanyTalentDevelopmentFormValues>();
  const sessionContext = useMemo(() => createCompanyOnboardingSessionContext(session), [session]);
  const talentDevelopment = Form.useWatch('talentDevelopment', form);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const loadTalentDevelopment = useCallback(async () => {
    setLoading(true);
    setLoadError(undefined);
    try {
      form.setFieldsValue({ talentDevelopment: await getCompanyTalentDevelopment(sessionContext) });
    } catch (error) {
      setLoadError(getReadableTalentDevelopmentError(error, '人才发展暂不可用，请稍后重试'));
    } finally {
      setLoading(false);
    }
  }, [form, sessionContext]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadTalentDevelopment();
    });
  }, [loadTalentDevelopment]);

  async function handleSave(values: CompanyTalentDevelopmentFormValues) {
    setSaving(true);
    setSaveError(undefined);
    try {
      form.setFieldsValue({
        talentDevelopment: await saveCompanyTalentDevelopment(values.talentDevelopment.trim(), sessionContext),
      });
    } catch (error) {
      setSaveError(getReadableTalentDevelopmentError(error, '保存人才发展失败，请稍后重试'));
    } finally {
      setSaving(false);
    }
  }

  const isEmpty = !loading && !loadError && !talentDevelopment?.trim();

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="人才发展"
        description="维护对外展示的人才培养、晋升机制与成长路径。"
      />
      {loading ? <Card><Skeleton active paragraph={{ rows: 6 }} /></Card> : null}
      {loadError ? (
        <Alert
          type="error"
          showIcon
          title="人才发展加载失败"
          description={loadError}
          action={<Button size="small" onClick={() => void loadTalentDevelopment()}>重新加载</Button>}
        />
      ) : null}
      {saveError ? (
        <Alert
          type="error"
          showIcon
          title="人才发展保存失败"
          description={saveError}
        />
      ) : null}
      {!loading && !loadError ? (
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Card title="人才发展">
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              {isEmpty ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂未填写人才发展" /> : null}
              <Form.Item name="talentDevelopment" style={{ marginBottom: 0 }}>
                <Input.TextArea
                  rows={10}
                  maxLength={2000}
                  showCount
                  placeholder="介绍培养计划、晋升机制与成长路径"
                />
              </Form.Item>
              <Flex justify="flex-end">
                <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
                  保存人才发展
                </Button>
              </Flex>
            </Space>
          </Card>
        </Form>
      ) : null}
    </Space>
  );
}

function getReadableTalentDevelopmentError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim() ? error.message : fallback;
}
