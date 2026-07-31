const adminDateTimeFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function formatAdminDateTime(value?: string | null) {
  if (!value) {
    return '-';
  }

  return adminDateTimeFormatter.format(new Date(value));
}
