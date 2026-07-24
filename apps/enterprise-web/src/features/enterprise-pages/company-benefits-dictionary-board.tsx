'use client';

import { SaveOutlined } from '@ant-design/icons';
import { companyBenefitDisplayMeta } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Divider, Flex, message, Skeleton, Space, Typography } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { notifyCompanyContentCompletionChanged } from './company/company-content-completion-events';
import { getCompanyProfileContent, updateCompanyProfileContent } from './company/company-profile-content-api-adapter';

interface CompanyBenefitsDictionaryBoardProps {
  canEdit: boolean;
}

export function CompanyBenefitsDictionaryBoard({ canEdit }: CompanyBenefitsDictionaryBoardProps) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [benefitCodes, setBenefitCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [selectionError, setSelectionError] = useState<string>();
  const [saving, setSaving] = useState(false);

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
      notifyCompanyContentCompletionChanged('benefits');
      messageApi.success('福利待遇已保存。');
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存福利待遇失败，请稍后重试。'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Space className="enterprise-page-stack enterprise-company-content-stack" direction="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      {loading ? <Card><Skeleton active paragraph={{ rows: 6 }} /></Card> : null}
      {loadError ? <Alert type="error" showIcon message="福利待遇加载失败" description={loadError} action={<Button size="small" onClick={() => void loadBenefits()}>重新加载</Button>} /> : null}
      {saveError ? <Alert type="error" showIcon message="福利待遇保存失败" description={saveError} /> : null}
      {selectionError ? <Alert type="warning" showIcon message={selectionError} /> : null}
      {!loading && !loadError ? (
        <Card className="enterprise-company-content-card" title="福利项目">
          <div className="enterprise-company-content-scroll">
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看福利待遇" /> : null}
              {companyBenefitDisplayMeta.groups.map((group, index) => (
                <div key={group.code}>
                  <section className="enterprise-company-choice-section">
                    <Typography.Text className="enterprise-company-choice-heading">{group.label}</Typography.Text>
                    <Space wrap size={[12, 12]} style={{ display: 'flex', marginTop: 12 }}>
                      {group.items.map((item) => (
                        <button
                          key={item.code}
                          type="button"
                          className={`enterprise-company-choice${benefitCodes.includes(item.code) ? ' is-selected' : ''}`}
                          aria-pressed={benefitCodes.includes(item.code)}
                          disabled={!canEdit}
                          onClick={canEdit ? () => updateSelection(item.code, !benefitCodes.includes(item.code)) : undefined}
                        >
                          {item.label}
                        </button>
                      ))}
                    </Space>
                  </section>
                  {index < companyBenefitDisplayMeta.groups.length - 1 ? <Divider className="enterprise-company-choice-divider" /> : null}
                </div>
              ))}
            </Space>
          </div>
          {canEdit ? <div className="enterprise-company-action-footer"><Flex justify="flex-end" gap={12}><Button onClick={() => { setBenefitCodes([]); setSelectionError(undefined); }} disabled={benefitCodes.length === 0}>清空</Button><Button type="primary" loading={saving} icon={<SaveOutlined />} onClick={() => void saveBenefits()}>保存</Button></Flex></div> : null}
        </Card>
      ) : null}
    </Space>
  );
}
