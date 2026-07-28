export const workEndMonthOptions = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));

export function buildWorkEndYearOptions(today = new Date(), yearCount = 76) {
  const options = ['至今'];

  for (let offset = 0; offset < yearCount; offset += 1) {
    options.push(String(today.getFullYear() - offset));
  }

  return options;
}

export function createWorkEndMonth(year: string, month: string) {
  return year === '至今' ? null : `${year}-${month}`;
}
