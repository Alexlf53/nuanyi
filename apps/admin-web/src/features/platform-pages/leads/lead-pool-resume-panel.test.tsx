import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { LeadPoolResumePanel } from './lead-pool-resume-panel';

describe('application lead resume panel', () => {
  it('renders the formal resume sections in the enterprise talent-bank order', () => {
    const markup = renderToStaticMarkup(
      <LeadPoolResumePanel
        resume={{
          candidateId: 'candidate-1',
          candidateName: '李雷',
          jobExpectations: [{ expectationId: 'expectation-1', title: '产品经理', cities: ['昆明'], salaryMin: 8000, salaryMax: 12000 }],
          disabilityInfo: { disabilityType: '肢体残障', disabilityLevel: '二级' },
          accessibilityTags: [],
          skills: [],
          educationExperiences: [{ school: '云南大学', degree: '本科', major: '计算机', startMonth: '2018-09', endMonth: '2022-06' }],
          workExperiences: [{ company: '暖益科技', title: '产品经理', startMonth: '2022-07', endMonth: '至今' }],
        }}
      />,
    );

    assert.ok(markup.indexOf('基础信息') < markup.indexOf('残障认证'));
    assert.ok(markup.indexOf('残障认证') < markup.indexOf('教育经历'));
    assert.ok(markup.indexOf('教育经历') < markup.indexOf('求职期望'));
    assert.ok(markup.indexOf('求职期望') < markup.indexOf('工作经历'));
  });
});
