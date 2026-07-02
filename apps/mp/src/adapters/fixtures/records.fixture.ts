import type { ApplicationRecord, BrowseRecord, ListRuntimeCopy } from '@/types/models';

const recordJobSummaries: Array<BrowseRecord['job']> = [
  {
    id: 'job-accessible-pm',
    title: '无障碍产品经理',
    salaryRange: '12-18K',
    companyName: '益达科技',
    workDistrict: '滨江区'
  },
  {
    id: 'job-service-qa',
    title: '客服质检专员',
    salaryRange: '6-9K',
    companyName: '暖云服务',
    workDistrict: '上城区'
  }
];

export const browseRecords: BrowseRecord[] = [
  { id: 'browse-1', job: recordJobSummaries[0], browsedAt: '今天 10:24' },
  { id: 'browse-2', job: recordJobSummaries[1], browsedAt: '昨天 18:12' }
];

export const applicationRecords: ApplicationRecord[] = [
  {
    id: 'app-1',
    job: recordJobSummaries[0],
    statusText: '面试待确认',
    statusTone: 'warning',
    submittedAt: '2026-06-25 09:30',
    updatedAt: '2026-06-26 10:15',
    timeline: [
      { id: 'tl-1', time: '06-26 10:15', statusText: '面试待确认', sourceText: '企业反馈', remark: '企业发起第一轮线上面试，请确认是否参加。' },
      { id: 'tl-2', time: '06-25 14:20', statusText: '企业已查看', sourceText: '企业反馈', remark: '益达科技已查看你的在线简历。' },
      { id: 'tl-3', time: '06-25 09:30', statusText: '已投递', sourceText: '系统记录', remark: '投递成功，已生成投递记录。' }
    ],
    interview: {
      roundIndex: 1,
      time: '2026-06-28 14:30',
      method: '线上',
      addressOrLink: '腾讯会议，链接将在确认后展示',
      contactName: '陈老师',
      contactPhone: '0571-88990011',
      remark: '如需文字沟通，请在确认时备注。',
      statusText: '待求职者确认'
    }
  },
  {
    id: 'app-2',
    job: recordJobSummaries[1],
    statusText: '企业正在继续处理',
    statusTone: 'info',
    submittedAt: '2026-06-24 16:08',
    updatedAt: '2026-06-25 11:06',
    timeline: [
      { id: 'tl-4', time: '06-25 11:06', statusText: '企业正在继续处理', sourceText: '企业反馈', remark: '企业还在评估岗位匹配情况。' },
      { id: 'tl-5', time: '06-24 16:08', statusText: '已投递', sourceText: '系统记录', remark: '投递成功，已生成投递记录。' }
    ]
  }
];

export const recordRuntimeCopy: ListRuntimeCopy = {
  loading: {
    state: 'loading',
    title: '正在加载记录',
    description: '这是端内加载态 mock，真实记录加载待 API 接入。'
  },
  empty: {
    state: 'empty',
    title: '暂无记录',
    description: '当前分类还没有记录，后续由记录 API 返回真实空态。'
  },
  error: {
    state: 'error',
    title: '记录暂时加载失败',
    description: '这是端内错误态边界，真实错误码和重试策略待 API 接入。',
    actionText: '重试'
  }
};
