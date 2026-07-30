import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { getTalentSearchResume } from './talent-search-resume-adapter';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('公开人才简历 adapter', () => {
  it('通过正式人才搜索简历接口读取公开简历', async () => {
    let requestUrl = '';
    globalThis.fetch = async (input) => {
      requestUrl = String(input);
      return new Response(JSON.stringify({
        success: true,
        data: {
          candidateId: 'candidate-1',
          candidateName: '李明',
          city: '杭州市',
          highestEducation: '本科',
          workYears: '3-5年',
          expectedPosition: '测试工程师',
          expectedCity: '杭州市',
          expectedSalary: '8000-10000',
          certificationStatus: 'approved',
          disabilityInfo: {
            disabilityType: '肢体残疾',
            disabilityLevel: '三级',
            disabilityAuthStatus: 'approved',
          },
          accessibilityTags: ['无障碍通道'],
          skills: ['TypeScript'],
          educationSummary: ['浙江大学 / 本科 / 计算机科学'],
          workSummary: ['暖益科技 / 测试工程师'],
        },
      }), { status: 200 });
    };

    const resume = await getTalentSearchResume('candidate-1');

    assert.equal(requestUrl, '/api/v1/enterprise/talent-search/candidates/candidate-1/resume');
    assert.equal(resume.candidateName, '李明');
    assert.deepEqual(resume.disabilityInfo, {
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      disabilityAuthStatus: 'approved',
    });
    assert.deepEqual(resume.workSummary, ['暖益科技 / 测试工程师']);
  });
});
