'use client';

import { Avatar, Button, Descriptions, Drawer, Empty, Space, Typography } from 'antd';
import { useEffect, useState } from 'react';

import { DeliveryDetailSection } from '../applications-management-board.config';
import { useCompanyMaterialPreview } from '../company/use-company-material-preview';
import { EnterpriseDetailLoading } from '../../enterprise-shell/enterprise-loading-state';
import { ResumeContactRevealField } from '../resume-contact-reveal-field';
import {
  getTalentSearchResume,
  revealTalentSearchResumeContact,
  type TalentSearchResumeRecord,
} from './talent-search-resume-adapter';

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

export function TalentSearchResumeContent({ resume }: { resume: TalentSearchResumeRecord }) {
  const avatarPreviewUrl = useCompanyMaterialPreview(resume.avatarUrl);

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <DeliveryDetailSection title="基础信息">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          {avatarPreviewUrl ? (
            <Avatar size={88} src={avatarPreviewUrl} alt={`${resume.candidateName ?? '候选人'}头像`} />
          ) : (
            <Avatar size={88}>暂无头像</Avatar>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <Typography.Text strong style={{ display: 'block', fontSize: 16, marginBottom: 8 }}>
              {resume.candidateName ?? '未填写'}
            </Typography.Text>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="简历手机号">
                <ResumeContactRevealField
                  label="简历手机号"
                  value={resume.resumeMobile}
                  onReveal={() => revealTalentSearchResumeContact(resume.candidateId, 'mobile')}
                />
              </Descriptions.Item>
              <Descriptions.Item label="微信号">
                <ResumeContactRevealField
                  label="微信号"
                  value={resume.wechat}
                  onReveal={() => revealTalentSearchResumeContact(resume.candidateId, 'wechat')}
                />
              </Descriptions.Item>
              <Descriptions.Item label="性别">{resume.gender ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="出生年月">{resume.birthMonth ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="最高学历">{resume.highestEducation ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="工作经验">{resume.workYears ?? '未填写'}</Descriptions.Item>
            </Descriptions>
          </div>
        </div>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="残障认证">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="认证状态">{resume.certificationStatus?.label ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障类别">{resume.disabilityInfo.disabilityType ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障等级">{resume.disabilityInfo.disabilityLevel ?? '未填写'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
      {resume.educationExperiences.map((experience, index) => (
        <DeliveryDetailSection key={`${experience.school}-${experience.startMonth}`} title={index === 0 ? '教育经历' : `教育经历${index + 1}`}>
          <Descriptions column={2} size="small">
            <Descriptions.Item label="学校名称">{experience.school}</Descriptions.Item>
            {experience.degree ? <Descriptions.Item label="学历">{experience.degree}</Descriptions.Item> : null}
            {experience.major ? <Descriptions.Item label="专业">{experience.major}</Descriptions.Item> : null}
            {experience.startMonth && experience.endMonth ? <Descriptions.Item label="时间">{`${experience.startMonth} ～ ${experience.endMonth}`}</Descriptions.Item> : null}
          </Descriptions>
        </DeliveryDetailSection>
      ))}
      {!resume.educationExperiences.length ? <Empty description="暂无教育经历" /> : null}
      <DeliveryDetailSection title="求职期望">
        {resume.jobExpectations.length ? (
          <Space orientation="vertical" size={8} style={{ width: '100%' }}>
            {resume.jobExpectations.map((expectation) => (
              <Typography.Text key={expectation.expectationId}>
                {expectation.title} | {expectation.cities.join('、')} | {expectation.salaryMin === undefined || expectation.salaryMax === undefined ? '未填写' : `${expectation.salaryMin}-${expectation.salaryMax}元`}
              </Typography.Text>
            ))}
          </Space>
        ) : (
          <Empty description="暂无求职期望" />
        )}
      </DeliveryDetailSection>
      {resume.workExperiences.map((experience, index) => (
        <DeliveryDetailSection key={`${experience.company}-${experience.startMonth}`} title={index === 0 ? '工作经历' : `工作经历${index + 1}`}>
          <Descriptions column={2} size="small">
            <Descriptions.Item label="公司名称">{experience.company}</Descriptions.Item>
            <Descriptions.Item label="职位">{experience.title}</Descriptions.Item>
            {experience.startMonth && experience.endMonth ? (
              <Descriptions.Item label="任职时间">
                {`${experience.startMonth} ～ ${experience.endMonth}`}
              </Descriptions.Item>
            ) : null}
          </Descriptions>
          {experience.description ? (
            <div style={{ marginTop: 12 }}>
              <Typography.Text type="secondary">工作内容</Typography.Text>
              <Typography.Paragraph style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {experience.description}
              </Typography.Paragraph>
            </div>
          ) : null}
          {experience.performance ? (
            <div style={{ marginTop: 12 }}>
              <Typography.Text type="secondary">工作业绩</Typography.Text>
              <Typography.Paragraph style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {experience.performance}
              </Typography.Paragraph>
            </div>
          ) : null}
        </DeliveryDetailSection>
      ))}
      {!resume.workExperiences.length ? <Empty description="暂无工作经历" /> : null}
    </Space>
  );
}
