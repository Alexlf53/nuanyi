import type { ProfileAction, ProfileOverview } from '@/types/models';

export const profileOverview: ProfileOverview = {
  id: 'user-liming',
  name: '李明',
  avatarText: '明',
  realNameAuthStatus: '未实名',
  disabilityAuthStatus: '残疾人认证待接入',
  disabilityCertificationEntry: {
    title: '残疾人认证',
    description: '用于后续投递前置校验和平台材料核验；当前只展示入口说明，不上传材料。',
    pendingCopy: '材料与审核状态待平台接口支持',
    actionText: '查看接入说明',
    target: { type: 'toast', title: '残疾人认证待平台接口支持，暂不能上传材料' }
  },
  resumeCompleteness: 72,
  largeTextEnabled: false
};

export const profileCommonActions: ProfileAction[] = [
  { id: 'online-resume', label: '在线简历', target: { type: 'resume' } },
  { id: 'attachment-resume', label: '附件简历', target: { type: 'toast', title: '附件简历页待文件 API 接入' } },
  { id: 'expectations', label: '求职期望', target: { type: 'toast', title: '求职期望页待 API 接入' } },
  { id: 'address', label: '住址管理', target: { type: 'toast', title: '住址管理页待地图/API 接入' } }
];

export const profileSettings: ProfileAction[] = [
  { id: 'large-text', label: '大字模式', target: { type: 'toast', title: '大字模式仅展示 mock 状态' } },
  { id: 'notifications', label: '通知设置', target: { type: 'messages' } },
  { id: 'privacy', label: '隐私授权', target: { type: 'toast', title: '隐私授权页待正式文案接入' } },
  { id: 'service', label: '联系客服', target: { type: 'messages' } },
  { id: 'logout', label: '退出登录', target: { type: 'toast', title: '登录态待 API 接入，当前不执行退出' } }
];
