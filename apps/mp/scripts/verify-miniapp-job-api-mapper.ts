import assert from 'node:assert/strict';
import {
  mapMiniappJob,
  mapMiniappJobDetailResponse,
  mapMiniappJobListPageResponse,
  mapMiniappJobListResponse,
  type MiniappJobDto
} from '../src/adapters/miniapp-job-mapper.ts';
import { buildMiniappJobListRequestData } from '../src/adapters/miniapp-job-list-query.ts';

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
assert.equal(negotiableViewModel.workDistrict, '西湖区');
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
assert.equal(rangeViewModel.salaryRange, '5000-8000K');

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
      totalPages: 1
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
      totalPages: 2
    }
  }
});
assert.equal(listPageViewModel.items.length, 2);
assert.equal(listPageViewModel.pagination.page, 1);
assert.equal(listPageViewModel.pagination.pageSize, 20);
assert.equal(listPageViewModel.pagination.totalItems, 35);
assert.equal(listPageViewModel.pagination.totalPages, 2);
assert.equal(listPageViewModel.pagination.hasMore, true);

const failedListViewModels = mapMiniappJobListResponse({
  success: false,
  data: {
    items: [negotiableJob]
  }
});
assert.deepEqual(failedListViewModels, []);

const fallbackListPageViewModel = mapMiniappJobListPageResponse({
  success: false,
  data: {
    items: [negotiableJob]
  }
});
assert.deepEqual(fallbackListPageViewModel.items, []);
assert.equal(fallbackListPageViewModel.pagination.page, 1);
assert.equal(fallbackListPageViewModel.pagination.totalPages, 1);
assert.equal(fallbackListPageViewModel.pagination.hasMore, false);

const detailViewModel = mapMiniappJobDetailResponse({
  success: true,
  data: rangeJob
});
assert.equal(detailViewModel?.id, 'job-api-range');
assert.equal(detailViewModel?.salaryRange, '5000-8000K');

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
assert.equal(fallbackViewModel.workDistrict, '地区待同步');
assert.equal(fallbackViewModel.experienceRequirement, '经验不限');
assert.equal(fallbackViewModel.educationRequirement, '学历不限');
assert.deepEqual(fallbackViewModel.accessibilityTags, []);
assert.equal(fallbackViewModel.detail, '职位详情待同步');
assert.equal(fallbackViewModel.companyDescription, '企业说明待同步');
assert.equal(fallbackViewModel.headcountText, '招聘人数待同步');
assert.equal(fallbackViewModel.workAddress, '详细地址待同步');
assert.equal(fallbackViewModel.distanceText, '距离待同步');
assert.equal(fallbackViewModel.salaryRange, '面议');
assert.equal(fallbackViewModel.publishedAtText, '发布时间待同步');

const failedDetailViewModel = mapMiniappJobDetailResponse({
  success: false,
  data: negotiableJob
});
assert.equal(failedDetailViewModel, undefined);

console.info('miniapp job api mapper verification passed');
