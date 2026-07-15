import type { ProfileAction, ProfileOverview } from '@/types/models';

export const profileOverview: ProfileOverview = {
  id: 'user-liming',
  name: '李明',
  avatarText: '明',
  realNameAuthStatus: '未实名',
  realNameAuthStatusTone: 'warning',
  disabilityAuthStatus: '认证资料待完善',
  disabilityAuthStatusTone: 'warning',
  disabilityCertificationEntry: {
    title: '残疾人认证',
    description: '用于投递前置校验和身份核验。',
    pendingCopy: '认证资料待完善',
    actionText: '查看说明',
    target: { type: 'disabilityCertification' }
  },
  resumeCompleteness: 72,
  largeTextEnabled: false
};

export const profileCommonActions: ProfileAction[] = [
  { id: 'online-resume', label: '在线简历', target: { type: 'resume' } },
  { id: 'attachment-resume', label: '附件简历', target: { type: 'toast', title: '附件简历暂不可用' } },
  { id: 'expectations', label: '求职期望', target: { type: 'jobExpectations' } },
  { id: 'address', label: '住址管理', target: { type: 'address' } }
];

export const profileSettings: ProfileAction[] = [
  { id: 'reset-password', label: '重置密码', target: { type: 'resetPassword' } },
  { id: 'large-text', label: '大字模式', target: { type: 'toast', title: '大字模式暂不可用' } },
  { id: 'notifications', label: '通知设置', target: { type: 'messages' } },
  { id: 'privacy', label: '隐私授权', target: { type: 'toast', title: '隐私授权暂不可用' } },
  { id: 'service', label: '联系客服', target: { type: 'messages' } },
  { id: 'logout', label: '退出登录', target: { type: 'toast', title: '退出登录暂不可用' } }
];
