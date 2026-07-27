import type { ApplicationRecord } from '@/types/models';

export type RecordDisplayMode = 'application' | 'interview';

export interface RecordDateGroupItem {
  record: ApplicationRecord;
  mode: RecordDisplayMode;
  occurredAt: string;
}

export interface RecordDateGroup {
  key: string;
  title: string;
  items: RecordDateGroupItem[];
}

function formatRecordDateTitle(date: string) {
  const [, month, day] = date.slice(0, 10).split('-');
  return `${Number(month)}月${Number(day)}日`;
}

export function createRecordDateGroups(items: RecordDateGroupItem[]): RecordDateGroup[] {
  const groups = new Map<string, RecordDateGroup>();

  for (const item of items) {
    const key = item.occurredAt.slice(0, 10);
    const group = groups.get(key) ?? {
      key,
      title: formatRecordDateTitle(key),
      items: []
    };

    group.items.push(item);
    groups.set(key, group);
  }

  return [...groups.values()]
    .sort((left, right) => right.key.localeCompare(left.key))
    .map((group) => ({
      ...group,
      items: [...group.items].sort((left, right) => right.occurredAt.localeCompare(left.occurredAt))
    }));
}
