import type { ApplicationCheckItem, JobExpectation, ListRuntimeCopy } from '@/types/models';

export const expectations: JobExpectation[] = [
  { id: 'exp-product', title: '产品经理', workCity: '杭州', salaryRange: '10-20K', industry: '互联网/软件/信息技术', isCurrent: true },
  { id: 'exp-ops', title: '运营专员', workCity: '杭州', salaryRange: '5-10K', industry: '不限', isCurrent: false },
  { id: 'exp-admin', title: '行政助理', workCity: '杭州', salaryRange: '5-8K', industry: '专业服务', isCurrent: false }
];

export const applicationCheckItems: ApplicationCheckItem[] = [
  { id: 'real-name', title: '实名认证', statusText: '未完成', actionText: '去认证', complete: false, mockAction: { type: 'toast', title: '实名认证页待 API 接入' } },
  { id: 'disability-auth', title: '残疾人认证', statusText: '材料与审核状态待平台接口支持', actionText: '查看说明', complete: false, mockAction: { type: 'toast', title: '残疾人认证页待平台接口支持' } },
  { id: 'resume', title: '在线简历', statusText: '缺少教育或工作经历', actionText: '补简历', complete: false, mockAction: { type: 'toast', title: '在线简历页待 API 接入' } }
];

export const jobHomeRuntimeCopy: ListRuntimeCopy = {
  loading: {
    state: 'loading',
    title: '正在加载职位',
    description: '正在请求职位 API，请稍候。'
  },
  empty: {
    state: 'empty',
    title: '暂无匹配职位',
    description: '当前筛选条件下没有已发布职位，请调整筛选或稍后再试。',
    actionText: '调整筛选'
  },
  error: {
    state: 'error',
    title: '职位列表暂时加载失败',
    description: '请检查网络或 API 服务状态后重试。',
    actionText: '重试'
  }
};
