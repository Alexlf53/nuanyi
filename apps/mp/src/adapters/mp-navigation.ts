import type { MockNavigationTarget } from '@/types/models';
import type { MessageItem } from '@/types/models';

export function navigateMessage(item: MessageItem) {
  if (item.relatedId && (item.relatedType === 'application' || item.relatedType === 'interview')) {
    uni.navigateTo({ url: `/subpackages/applications/detail?id=${item.relatedId}${item.relatedType === 'interview' ? '&focus=interview' : ''}` });
    return;
  }

  uni.navigateTo({ url: '/subpackages/messages/index' });
}

export function runMockNavigation(target: MockNavigationTarget) {
  switch (target.type) {
    case 'applicationDetail':
      uni.navigateTo({
        url: `/subpackages/applications/detail?id=${target.applicationId}${target.focus === 'interview' ? '&focus=interview' : ''}`
      });
      return;
    case 'disabilityCertification':
      uni.navigateTo({ url: '/subpackages/certification/disability' });
      return;
    case 'jobDetail':
      uni.navigateTo({ url: `/subpackages/job/detail?id=${target.jobId}` });
      return;
    case 'jobExpectations':
      uni.navigateTo({ url: '/subpackages/job/expectations' });
      return;
    case 'address':
      uni.navigateTo({ url: '/subpackages/profile/address' });
      return;
    case 'login':
      uni.navigateTo({ url: '/pages/auth/login' });
      return;
    case 'resume':
      uni.navigateTo({
        url: target.section === 'attachment'
          ? '/subpackages/resume/edit?section=attachment&action=edit'
          : target.section === 'basic'
            ? '/subpackages/resume/edit?section=basic&action=edit'
            : '/subpackages/resume/index'
      });
      return;
    case 'resetPassword':
      uni.navigateTo({ url: '/pages/auth/reset-password?scene=reset' });
      return;
    case 'records':
      uni.switchTab({ url: '/pages/records/index' });
      return;
    case 'messages':
      uni.navigateTo({ url: '/subpackages/messages/index' });
      return;
    case 'toast':
      uni.showToast({ title: target.title, icon: 'none' });
      return;
  }
}

export function showMockToast(title: string) {
  uni.showToast({ title, icon: 'none' });
}
