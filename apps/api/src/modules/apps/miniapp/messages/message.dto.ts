export type {
  MiniappStationMessageDto,
  MiniappStationMessagePageDto,
  MiniappStationMessagePageQueryDto,
} from '@nuanyi/shared-kernel';

export interface MiniappStationMessageUnreadCountDto {
  unreadCount: number;
}

export interface MiniappStationMessageReadAllDto {
  updatedCount: number;
}
