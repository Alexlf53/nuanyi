'use client';

import { SaveOutlined } from '@ant-design/icons';
import { companyBenefitDisplayMeta } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Empty, Flex, Skeleton, Space, Tag, Typography } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { getCompanyProfileContent, updateCompanyProfileContent } from './company/company-profile-content-api-adapter';
import { PageSection } from './page-section';

interface CompanyBenefitsDictionaryBoardProps {
  canEdit: boolean;
}

export function CompanyBenefitsDictionaryBoard({ canEdit }: CompanyBenefitsDictionaryBoardProps) {
  const [benefitCodes, setBenefitCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [selectionError, setSelectionError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const benefitItems = useMemo(
    () => companyBenefitDisplayMeta.groups.flatMap((group) => group.items),
    [],
  );
  const selectedItems = benefitItems.filter((item) => benefitCodes.includes(item.code));

  const applyBenefits = useCallback((codes: string[]) => {
    setBenefitCodes(codes);
    setSelectionError(undefined);
  }, []);

  const loadBenefits = useCallback(async () => {
    setLoading(true);
    setLoadError(undefined);
    try {
      applyBenefits((await getCompanyProfileContent()).benefitCodes);
    } catch (error) {
      setLoadError(toEnterpriseApiErrorMessage(error, '福利待遇加载失败，请稍后重试。'));
    } finally {
      setLoading(false);
    }
  }, [applyBenefits]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadBenefits();
    });
  }, [loadBenefits]);

  function updateSelection(code: string, checked: boolean) {
    setSelectionError(undefined);
    if (!checked) {
      setBenefitCodes((codes) => codes.filter((item) => item !== code));
      return;
    }
    if (benefitCodes.length >= companyBenefitDisplayMeta.maxSelectedItems) {
      setSelectionError(`最多可选择 ${companyBenefitDisplayMeta.maxSelectedItems} 项福利待遇。`);
      return;
    }
    setBenefitCodes((codes) => [...codes, code]);
  }

  async function saveBenefits() {
    setSaving(true);
    setSaveError(undefined);
    try {
      const content = await updateCompanyProfileContent(
        { benefitCodes },
        '保存福利待遇失败，请稍后重试。',
      );
      applyBenefits(content.benefitCodes);
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存福利待遇失败，请稍后重试。'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Space className="enterprise-page-stack" direction="vertical" size={16} style={{ width: '100%' }}>
      <PageSection title="福利待遇" description="维护对求职者公开的福利待遇。" />
      {loading ? <Card><Skeleton active paragraph={{ rows: 6 }} /></Card> : null}
      {loadError ? <Alert type="error" showIcon message="福利待遇加载失败" description={loadError} action={<Button size="small" onClick={() => void loadBenefits()}>重新加载</Button>} /> : null}
      {saveError ? <Alert type="error" showIcon message="福利待遇保存失败" description={saveError} /> : null}
      {selectionError ? <Alert type="warning" showIcon message={selectionError} /> : null}
      {!loading && !loadError ? (
        <Card title="福利项目">
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看福利待遇" /> : null}
            {selectedItems.length === 0 ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂未设置福利待遇" /> : null}
            {selectedItems.length > 0 ? (
              <Space direction="vertical" size={8}>
                <Typography.Text strong>{`已选择 ${selectedItems.length} 项`}</Typography.Text>
                <Space wrap size={[8, 8]}>
                  {selectedItems.map((item) => (
                    <Tag key={item.code} closable={canEdit} onClose={canEdit ? () => updateSelection(item.code, false) : undefined}>
                      {item.label}
                    </Tag>
                  ))}
                </Space>
              </Space>
            ) : null}
            {canEdit ? companyBenefitDisplayMeta.groups.map((group) => (
              <section key={group.code}>
                <Typography.Text strong>{group.label}</Typography.Text>
                <Space wrap size={[8, 8]} style={{ display: 'flex', marginTop: 8 }}>
                  {group.items.map((item) => (
                    <Tag.CheckableTag
                      key={item.code}
                      checked={benefitCodes.includes(item.code)}
                      onChange={(checked) => updateSelection(item.code, checked)}
                    >
                      {item.label}
                    </Tag.CheckableTag>
                  ))}
                </Space>
              </section>
            )) : null}
            {canEdit ? (
              <Flex justify="flex-end">
                <Button type="primary" loading={saving} icon={<SaveOutlined />} onClick={() => void saveBenefits()}>
                  保存福利待遇
                </Button>
              </Flex>
            ) : null}
          </Space>
        </Card>
      ) : null}
    </Space>
  );
}
