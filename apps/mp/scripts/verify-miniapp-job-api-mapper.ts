import assert from 'node:assert/strict';
import {
  mapMiniappJob,
  mapMiniappJobDetailResponse,
  mapMiniappJobListPageResponse,
  mapMiniappJobListResponse,
  type MiniappJobDto
} from '../src/adapters/miniapp-job-mapper.ts';
import { buildMiniappJobListRequestData } from '../src/adapters/miniapp-job-list-query.ts';
import { buildMpRequestURL } from '../src/adapters/mp-request.ts';

const defaultListRequestData = buildMiniappJobListRequestData();
assert.deepEqual(defaultListRequestData, { page: 1, pageSize: 20 });
assert.equal('keyword' in defaultListRequestData, false);
assert.equal('city' in defaultListRequestData, false);
assert.equal('experienceRequirement' in defaultListRequestData, false);
assert.equal('educationRequirement' in defaultListRequestData, false);

assert.deepEqual(buildMiniappJobListRequestData({ keyword: ' 萨达 ', city: '', page: 2 }), {
  page: 2,
  pageSize: 20,
  keyword: '萨达'
});

const negotiableJob: MiniappJobDto = {
  jobId: 'job-api-negotiable',
  title: '客服专员',
  companyId: 'company-api',
  companyName: '暖益科技有限公司',
  companyLogoUrl: '/api/v1/miniapp/companies/company-api/logo/file',
  salaryMode: 'negotiable',
  salaryMin: 0,
  salaryMax: 100000,
  experienceRequirement: '不限',
  educationRequirement: '大专',
  tags: ['客服'],
  accessibilityTags: ['可远程'],
  description: '负责线上客户咨询和回访。',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  address: '暖益路 88 号',
  status: 'published',
  publishedAt: '2026-06-30T00:00:00.000Z',
  updatedAt: '2026-06-30T00:00:00.000Z'
};

const rangeJob: MiniappJobDto = {
  ...negotiableJob,
  jobId: 'job-api-range',
  salaryMode: 'range',
  salaryMin: 5000,
  salaryMax: 8000
};

const negotiableViewModel = mapMiniappJob(negotiableJob);
assert.equal(negotiableViewModel.id, 'job-api-negotiable');
assert.equal(negotiableViewModel.title, '客服专员');
assert.equal(negotiableViewModel.companyName, '暖益科技有限公司');
assert.equal(negotiableViewModel.companyLogoUrl, buildMpRequestURL(negotiableJob.companyLogoUrl));
assert.equal(negotiableViewModel.workDistrict, '西湖区');
assert.equal(negotiableViewModel.workAddress, '浙江省杭州市西湖区暖益路 88 号');
assert.equal(negotiableViewModel.salaryRange, '面议');
assert.notEqual(negotiableViewModel.salaryRange, '0-100000');
assert.notEqual(negotiableViewModel.salaryRange, '');
assert.equal(negotiableViewModel.experienceRequirement, '不限');
assert.equal(negotiableViewModel.educationRequirement, '大专');
assert.deepEqual(negotiableViewModel.accessibilityTags, ['可远程']);
assert.equal(negotiableViewModel.detail, '负责线上客户咨询和回访。');
assert.equal(negotiableViewModel.companyDescription, '企业说明待同步');
assert.equal(negotiableViewModel.statusDescription, '职位状态以企业发布和平台审核结果为准。');
assert.equal(negotiableViewModel.publishedAtText, '2026-06-30 发布');

const rangeViewModel = mapMiniappJob(rangeJob);
assert.equal(rangeViewModel.salaryRange, '5000-8000元');

const cardDisplayViewModel = mapMiniappJob({
  ...rangeJob,
  salaryMin: 7000,
  salaryMax: 10000,
  salaryMonths: 13,
  city: '杭州市',
  district: '滨江区',
  educationRequirement: '高中',
  experienceRequirement: '3-5年'
});
assert.equal(cardDisplayViewModel.salaryRange, '7000-10000元/13薪');
assert.equal(cardDisplayViewModel.workCity, '杭州市');
assert.equal(cardDisplayViewModel.workDistrict, '滨江区');
assert.equal(cardDisplayViewModel.educationRequirement, '高中');
assert.equal(cardDisplayViewModel.experienceRequirement, '3-5年');
assert.equal(mapMiniappJob({ ...rangeJob, salaryMin: 10100, salaryMax: 12000 }).salaryRange, '1.01-1.2万元');

const listViewModels = mapMiniappJobListResponse({
  success: true,
  data: {
    items: [
      negotiableJob,
      {
        ...rangeJob,
        jobId: 'job-api-cn-published',
        status: '已发布'
      },
      {
        ...rangeJob,
        jobId: 'job-api-state-missing',
        status: undefined,
        publicationState: undefined
      },
      {
        ...rangeJob,
        jobId: 'job-api-hidden',
        status: 'draft'
      }
    ],
    pagination: {
      page: 1,
      pageSize: 20,
      totalItems: 2,
      totalPages: 1,
      hasMore: false,
    }
  }
});
assert.equal(listViewModels.length, 3);
assert.equal(listViewModels[0]?.id, 'job-api-negotiable');
assert.equal(listViewModels[1]?.id, 'job-api-cn-published');
assert.equal(listViewModels[2]?.id, 'job-api-state-missing');

const listPageViewModel = mapMiniappJobListPageResponse({
  success: true,
  data: {
    items: [negotiableJob, rangeJob],
    pagination: {
      page: 1,
      pageSize: 20,
      totalItems: 35,
      totalPages: 2,
      hasMore: true,
    }
  }
});
assert.equal(listPageViewModel.items.length, 2);
assert.equal(listPageViewModel.pagination.page, 1);
assert.equal(listPageViewModel.pagination.pageSize, 20);
assert.equal(listPageViewModel.pagination.totalItems, 35);
assert.equal(listPageViewModel.pagination.totalPages, 2);
assert.equal(listPageViewModel.pagination.hasMore, true);

assert.throws(() => mapMiniappJobListResponse({ success: false }), /职位分页响应格式无效/);
assert.throws(() => mapMiniappJobListPageResponse({ success: false }), /职位分页响应格式无效/);

const detailViewModel = mapMiniappJobDetailResponse({
  success: true,
  data: rangeJob
});
assert.equal(detailViewModel?.id, 'job-api-range');
assert.equal(detailViewModel?.salaryRange, '5000-8000元');
assert.equal(detailViewModel?.companyLogoUrl, buildMpRequestURL(rangeJob.companyLogoUrl));

const multilineDetailViewModel = mapMiniappJob({
  ...rangeJob,
  jobId: 'job-api-multiline-detail',
  description: '【岗位职责】\n负责客户咨询。\n【任职要求】\n沟通清晰。'
});
assert.equal(multilineDetailViewModel.detail, '【岗位职责】\n负责客户咨询。\n【任职要求】\n沟通清晰。');

const fallbackViewModel = mapMiniappJob({
  jobId: 'job-api-fallback',
  salaryMode: 'negotiable',
  status: 'published'
});
assert.equal(fallbackViewModel.title, '职位名称待同步');
assert.equal(fallbackViewModel.companyName, '企业名称待同步');
assert.equal(fallbackViewModel.workDistrict, '');
assert.equal(fallbackViewModel.experienceRequirement, '经验不限');
assert.equal(fallbackViewModel.educationRequirement, '学历不限');
assert.deepEqual(fallbackViewModel.accessibilityTags, []);
assert.equal(fallbackViewModel.detail, '职位详情待同步');
assert.equal(fallbackViewModel.companyDescription, '企业说明待同步');
assert.equal(fallbackViewModel.headcountText, '招聘人数待同步');
assert.equal(fallbackViewModel.workAddress, '详细地址待同步');
assert.equal(fallbackViewModel.distanceText, '');
assert.equal(fallbackViewModel.salaryRange, '面议');
assert.equal(fallbackViewModel.publishedAtText, '发布时间待同步');

const failedDetailViewModel = mapMiniappJobDetailResponse({
  success: false,
  data: negotiableJob
});
assert.equal(failedDetailViewModel, undefined);

console.info('miniapp job api mapper verification passed');
