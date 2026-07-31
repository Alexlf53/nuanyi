import type { NearbyJobDependencyState } from '@/adapters/address-adapter';

type UnavailableNearbyDependencyState = Exclude<NearbyJobDependencyState['state'], 'ready'>;

export function getNearbyAddressPrompt(state: UnavailableNearbyDependencyState) {
  if (state === 'missing-address') {
    return {
      title: '请完善住址',
      content: '请先完善住址，再查看附近职位。'
    };
  }

  return {
    title: '请完善住址',
    content: '请完善住址并补充定位信息，再查看附近职位。'
  };
}
