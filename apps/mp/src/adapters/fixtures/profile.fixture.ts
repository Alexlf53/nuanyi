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
    description: '用于后续投递前置校验和平台材料核验；当前只展示入口说明，不上传材料。',
    pendingCopy: '材料与审核状态待平台能力支持',
    actionText: '查看说明',
    target: { type: 'disabilityCertification' }
  },
  resumeCompleteness: 72,
  largeTextEnabled: false
};

export const profileCommonActions: ProfileAction[] = [
  { id: 'online-resume', label: '在线简历', target: { type: 'resume' } },
  { id: 'attachment-resume', label: '附件简历', target: { type: 'toast', title: '附件简历功能准备中' } },
  { id: 'expectations', label: '求职期望', target: { type: 'jobExpectations' } },
  { id: 'address', label: '住址管理', target: { type: 'toast', title: '住址管理功能准备中' } }
];

export const profileSettings: ProfileAction[] = [
  { id: 'reset-password', label: '重置密码', target: { type: 'resetPassword' } },
  { id: 'large-text', label: '大字模式', target: { type: 'toast', title: '大字模式当前为页面预览状态' } },
  { id: 'notifications', label: '通知设置', target: { type: 'messages' } },
  { id: 'privacy', label: '隐私授权', target: { type: 'toast', title: '隐私授权说明准备中' } },
  { id: 'service', label: '联系客服', target: { type: 'messages' } },
  { id: 'logout', label: '退出登录', target: { type: 'toast', title: '退出登录功能准备中，当前不执行退出' } }
];
