export function formatJobCardDistance(distanceText: string) {
  return distanceText && distanceText !== '距离待同步' ? `距住址${distanceText}` : '';
}
