import type { MiniappNavigationTarget } from '@/types/models';
import type { MessageItem } from '@/types/models';

export function navigateToMiniappPage(url: string) {
  uni.navigateTo({
    url,
    animationType: 'none',
    fail: ({ errMsg }) => {
      if (errMsg.includes('page limit')) {
        uni.redirectTo({ url, animationType: 'none' });
        return;
      }

      uni.showToast({ title: '页面打开失败，请重试', icon: 'none' });
    },
  });
}

export function navigateMessage(item: MessageItem) {
  if (item.relatedId && (item.relatedType === 'application' || item.relatedType === 'interview')) {
    navigateToMiniappPage(`/pages/applications/detail?id=${item.relatedId}${item.relatedType === 'interview' ? '&focus=interview' : ''}`);
    return;
  }

  navigateToMiniappPage('/pages/messages/index');
}

export function runMiniappNavigation(target: MiniappNavigationTarget) {
  switch (target.type) {
    case 'applicationDetail':
      navigateToMiniappPage(`/pages/applications/detail?id=${target.applicationId}${target.focus === 'interview' ? '&focus=interview' : ''}`);
      return;
    case 'disabilityCertification':
      navigateToMiniappPage('/pages/certification/disability');
      return;
    case 'jobDetail':
      navigateToMiniappPage(`/pages/jobs/detail?id=${target.jobId}`);
      return;
    case 'jobExpectations':
      navigateToMiniappPage('/pages/jobs/expectations');
      return;
    case 'address':
      navigateToMiniappPage('/pages/profile/address');
      return;
    case 'login':
      navigateToMiniappPage('/pages/auth/login');
      return;
    case 'resume':
      navigateToMiniappPage(target.section === 'attachment'
        ? '/pages/resume/edit?section=attachment&action=edit'
        : target.section === 'basic'
          ? '/pages/resume/edit?section=basic&action=edit'
          : '/pages/resume/index');
      return;
    case 'resetPassword':
      navigateToMiniappPage('/pages/auth/reset-password?scene=reset');
      return;
    case 'records':
      uni.switchTab({ url: '/pages/records/index' });
      return;
    case 'messages':
      navigateToMiniappPage('/pages/messages/index');
      return;
    case 'toast':
      uni.showToast({ title: target.title, icon: 'none' });
      return;
  }
}

export function showMiniappToast(title: string) {
  uni.showToast({ title, icon: 'none' });
}
