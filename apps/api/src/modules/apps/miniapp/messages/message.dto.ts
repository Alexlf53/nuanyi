import type { StationMessageType } from '../../../foundation/messages/station-message.contracts';

export interface MiniappStationMessageDto {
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

export interface MiniappStationMessageUnreadCountDto {
  unreadCount: number;
}

export interface MiniappStationMessageReadAllDto {
  updatedCount: number;
}
