import { Injectable } from '@nestjs/common';

@Injectable()
export class AppConfigService {
  get port(): number {
    return Number(process.env.PORT ?? 3001);
  }

  get databaseUrl(): string {
    return process.env.DATABASE_URL ?? '';
  }
}
