import { HttpAdapterHost } from '@nestjs/core';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

@Injectable()
export class JsonBodyParserErrorMiddleware implements OnModuleInit {
  constructor(@Inject(HttpAdapterHost) private readonly adapterHost: HttpAdapterHost) {}

  onModuleInit(): void {
    this.adapterHost.httpAdapter.getInstance().use((error: Error & { status?: number; type?: string }, _request: unknown, response: { status(code: number): { json(body: unknown): void } }, next: (error: Error) => void) => {
      if (error.status === 400 && error.type === 'entity.parse.failed') {
        response.status(400).json({ success: false, error: { code: 'API_JSON_BODY_INVALID', message: 'JSON 请求体无效' } });
        return;
      }
      next(error);
    });
  }
}
