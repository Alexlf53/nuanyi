export type StationMessageType = 'delivery_progress' | 'interview' | 'system';

export interface StationMessageRecord {
  messageId: string;
  userId: string;
  type: StationMessageType;
  title: string;
  summary: string;
  relatedType: string;
  relatedId: string;
  readAt?: string;
  createdAt: string;
}

export interface StationMessagePageRequest {
  page: number;
  pageSize: number;
}

export interface StationMessagePage {
  items: StationMessageRecord[];
  total: number;
}

export interface StationMessageRepositoryPort {
  list(userId: string): Promise<StationMessageRecord[]>;
  listPage(userId: string, request: StationMessagePageRequest): Promise<StationMessagePage>;
  unreadCount(userId: string): number | Promise<number>;
  markRead(userId: string, messageId: string): StationMessageRecord | Promise<StationMessageRecord>;
  markAllRead(userId: string): number | Promise<number>;
  add(message: Omit<StationMessageRecord, 'messageId' | 'createdAt'>): StationMessageRecord | Promise<StationMessageRecord>;
}
