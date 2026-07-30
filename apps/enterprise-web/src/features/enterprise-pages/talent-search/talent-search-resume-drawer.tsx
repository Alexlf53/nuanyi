'use client';

import { Button, Descriptions, Drawer, Empty, Space, Typography } from 'antd';
import { useEffect, useState } from 'react';

import { DeliveryDetailSection } from '../applications-management-board.config';
import { EnterpriseDetailLoading } from '../../enterprise-shell/enterprise-loading-state';
import { getTalentSearchResume, type TalentSearchResumeRecord } from './talent-search-resume-adapter';

export function TalentSearchResumeDrawer({
  candidateId,
  onClose,
}: {
  candidateId?: string;
  onClose: () => void;
}) {
  const [resume, setResume] = useState<TalentSearchResumeRecord>();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    if (!candidateId) return;

    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setLoading(true);
      setResume(undefined);
      setErrorMessage(undefined);
      void getTalentSearchResume(candidateId)
        .then((result) => {
          if (active) setResume(result);
        })
        .catch((error: Error) => {
          if (active) setErrorMessage(error.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
    };
  }, [candidateId, reloadVersion]);

  return (
    <Drawer
      title={<Typography.Text strong>简历详情</Typography.Text>}
      open={Boolean(candidateId)}
      width={760}
      destroyOnHidden
      onClose={onClose}
      footer={<Button onClick={onClose}>返回</Button>}
    >
      {loading ? <EnterpriseDetailLoading /> : null}
      {errorMessage ? (
        <Empty description={errorMessage}>
          <Button onClick={() => setReloadVersion((current) => current + 1)}>重试</Button>
        </Empty>
      ) : null}
      {resume ? <TalentSearchResumeContent resume={resume} /> : null}
      {!loading && !errorMessage && !resume ? <Empty description="暂无简历详情" /> : null}
    </Drawer>
  );
}

function TalentSearchResumeContent({ resume }: { resume: TalentSearchResumeRecord }) {
  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <DeliveryDetailSection title="基础信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="姓名">{resume.candidateName ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="所在城市">{resume.city ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="最高学历">{resume.highestEducation ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="工作年限">{resume.workYears ?? '未填写'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="求职期望">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="期望职位">{resume.expectedPosition ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="期望城市">{resume.expectedCity ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="期望薪资">{resume.expectedSalary ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="技能标签">{resume.skills.join('、') || '暂无'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="教育经历">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="教育经历">{resume.educationSummary.join('；') || '暂无'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="工作经历">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="工作经历">{resume.workSummary.join('；') || '暂无'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="残障认证">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="认证状态">{resume.certificationStatus ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障类别">{resume.disabilityInfo.disabilityType ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障等级">{resume.disabilityInfo.disabilityLevel ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="无障碍适配">{resume.accessibilityTags.join('、') || '暂无'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
    </Space>
  );
}
