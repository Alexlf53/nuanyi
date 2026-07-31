'use client';

import type { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';
import { Avatar, Descriptions, Empty, Space, Typography } from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { requestAdminResponse } from '../shared/admin-api-client';

function LeadResumeSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="admin-lead-resume-section">
      <Typography.Text strong className="admin-lead-resume-section-title">{title}</Typography.Text>
      <div className="admin-lead-resume-section-body">{children}</div>
    </section>
  );
}

function LeadResumeAvatar({ avatarUrl, candidateName }: { avatarUrl: string; candidateName?: string }) {
  const [previewUrl, setPreviewUrl] = useState<string>();

  useEffect(() => {
    let disposed = false;
    let objectUrl: string | undefined;

    void requestAdminResponse(avatarUrl, { requireAdminBearer: true })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('resume avatar request failed');
        }

        return response.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (!disposed) {
          setPreviewUrl(objectUrl);
        }
      })
      .catch(() => {
        if (!disposed) {
          setPreviewUrl(undefined);
        }
      });

    return () => {
      disposed = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [avatarUrl]);

  return previewUrl ? (
    <Avatar size={88} src={previewUrl} alt={`${candidateName ?? '候选人'}头像`} />
  ) : (
    <Avatar size={88}>暂无头像</Avatar>
  );
}

export function LeadPoolResumePanel({ resume }: { resume: EnterprisePublicTalentResumeDto }) {
  return (
    <Space orientation="vertical" size={16} className="admin-detail-stack">
      <LeadResumeSection title="基础信息">
        <div className="admin-lead-resume-basic-info">
          {resume.avatarUrl ? (
            <LeadResumeAvatar avatarUrl={resume.avatarUrl} candidateName={resume.candidateName} />
          ) : (
            <Avatar size={88}>暂无头像</Avatar>
          )}
          <div className="admin-lead-resume-basic-fields">
            <Typography.Text strong className="admin-lead-resume-name">
              {resume.candidateName ?? '未填写'}
            </Typography.Text>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="简历手机号">{resume.resumeMobile ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="微信号">{resume.wechat ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="性别">{resume.gender ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="出生年月">{resume.birthMonth ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="最高学历">{resume.highestEducation ?? '未填写'}</Descriptions.Item>
              <Descriptions.Item label="工作经验">{resume.workYears ?? '未填写'}</Descriptions.Item>
            </Descriptions>
          </div>
        </div>
      </LeadResumeSection>
      <LeadResumeSection title="残障认证">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="认证状态">{resume.certificationStatus?.label ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障类别">{resume.disabilityInfo.disabilityType ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障等级">{resume.disabilityInfo.disabilityLevel ?? '未填写'}</Descriptions.Item>
        </Descriptions>
      </LeadResumeSection>
      {resume.educationExperiences.map((experience, index) => (
        <LeadResumeSection key={`${experience.school}-${experience.startMonth}`} title={index === 0 ? '教育经历' : `教育经历${index + 1}`}>
          <Descriptions column={2} size="small">
            <Descriptions.Item label="学校名称">{experience.school}</Descriptions.Item>
            {experience.degree ? <Descriptions.Item label="学历">{experience.degree}</Descriptions.Item> : null}
            {experience.major ? <Descriptions.Item label="专业">{experience.major}</Descriptions.Item> : null}
            {experience.startMonth && experience.endMonth ? <Descriptions.Item label="时间">{`${experience.startMonth} ～ ${experience.endMonth}`}</Descriptions.Item> : null}
          </Descriptions>
        </LeadResumeSection>
      ))}
      {!resume.educationExperiences.length ? <Empty description="暂无教育经历" /> : null}
      <LeadResumeSection title="求职期望">
        {resume.jobExpectations.length ? (
          <Space orientation="vertical" size={8} className="admin-lead-resume-expectations">
            {resume.jobExpectations.map((expectation) => (
              <Typography.Text key={expectation.expectationId}>
                {expectation.title} | {expectation.cities.join('、')} | {expectation.salaryMin === undefined || expectation.salaryMax === undefined ? '未填写' : `${expectation.salaryMin}-${expectation.salaryMax}元`}
              </Typography.Text>
            ))}
          </Space>
        ) : (
          <Empty description="暂无求职期望" />
        )}
      </LeadResumeSection>
      {resume.workExperiences.map((experience, index) => (
        <LeadResumeSection key={`${experience.company}-${experience.startMonth}`} title={index === 0 ? '工作经历' : `工作经历${index + 1}`}>
          <Descriptions column={2} size="small">
            <Descriptions.Item label="公司名称">{experience.company}</Descriptions.Item>
            <Descriptions.Item label="职位">{experience.title}</Descriptions.Item>
            {experience.startMonth && experience.endMonth ? <Descriptions.Item label="任职时间">{`${experience.startMonth} ～ ${experience.endMonth}`}</Descriptions.Item> : null}
          </Descriptions>
          {experience.description ? (
            <div className="admin-lead-resume-paragraph">
              <Typography.Text type="secondary">工作内容</Typography.Text>
              <Typography.Paragraph>{experience.description}</Typography.Paragraph>
            </div>
          ) : null}
          {experience.performance ? (
            <div className="admin-lead-resume-paragraph">
              <Typography.Text type="secondary">工作业绩</Typography.Text>
              <Typography.Paragraph>{experience.performance}</Typography.Paragraph>
            </div>
          ) : null}
        </LeadResumeSection>
      ))}
      {!resume.workExperiences.length ? <Empty description="暂无工作经历" /> : null}
    </Space>
  );
}
