import type { ApplicationRecord, BrowseRecord, ListRuntimeCopy } from '@/types/models';
import { getInterviewStatusView } from '@/adapters/miniapp-interview-status';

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
    statusText: '待确认',
    statusTone: 'warning',
    submittedAt: '2026-06-25 09:30',
    updatedAt: '2026-06-26 10:15',
    timeline: [
      { id: 'tl-1', time: '06-26 10:15', statusText: '待确认', sourceText: '企业反馈', remark: '企业发起第一轮线上面试，请确认是否参加。' },
      { id: 'tl-2', time: '06-25 14:20', statusText: '企业已查看', sourceText: '企业反馈', remark: '益达科技已查看你的在线简历。' },
      { id: 'tl-3', time: '06-25 09:30', statusText: '已投递', sourceText: '系统记录', remark: '投递成功，已生成投递记录。' }
    ],
    interview: {
      roundIndex: 1,
      status: 'pending_confirmation',
      statusView: getInterviewStatusView('pending_confirmation'),
      time: '2026-06-28 14:30',
      method: '线上',
      addressOrLink: '腾讯会议，链接将在确认后展示',
      contactName: '陈老师',
      contactPhone: '0571-88990011',
      remark: '如需文字沟通，请在确认时备注。'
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
      { id: 'tl-4', time: '06-26 09:30', statusText: '待面试', sourceText: '企业反馈', remark: '你已接受面试邀约，请按约定时间参加。' },
      { id: 'tl-5', time: '06-25 11:06', statusText: '企业正在继续处理', sourceText: '企业反馈', remark: '企业还在评估岗位匹配情况。' },
      { id: 'tl-6', time: '06-24 16:08', statusText: '已投递', sourceText: '系统记录', remark: '投递成功，已生成投递记录。' }
    ],
    interview: {
      roundIndex: 1,
      status: 'pending_interview',
      statusView: getInterviewStatusView('pending_interview'),
      time: '2026-06-29 10:00',
      method: '线下',
      addressOrLink: '杭州市上城区暖云服务中心 3 楼',
      contactName: '周老师',
      contactPhone: '0571-88001234',
      remark: '到达后请联系前台协助引导。'
    }
  },
  {
    id: 'app-3',
    job: recordJobSummaries[0],
    statusText: '面试通过',
    statusTone: 'success',
    submittedAt: '2026-06-20 13:12',
    updatedAt: '2026-06-27 17:20',
    resumeSnapshotCompletion: {
      score: 92,
      missingItems: []
    },
    timeline: [
      { id: 'tl-7', time: '06-27 17:20', statusText: '面试通过', sourceText: '企业反馈', remark: '企业反馈本轮面试通过，请等待后续联系。' },
      { id: 'tl-8', time: '06-26 15:00', statusText: '已完成', sourceText: '企业反馈', remark: '本轮面试已完成。' },
      { id: 'tl-9', time: '06-20 13:12', statusText: '已投递', sourceText: '系统记录', remark: '投递成功，已生成投递记录。' }
    ],
    interview: {
      roundIndex: 1,
      status: 'passed',
      statusView: getInterviewStatusView('passed'),
      time: '2026-06-26 15:00',
      method: '线上',
      addressOrLink: '企业会议系统',
      contactName: '陈老师',
      contactPhone: '0571-88990011',
      remark: '企业反馈本轮面试通过。'
    }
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
