import { Body, Controller, Headers, Inject, Post } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappApplicationApplicationService } from './application.application-service';
import {
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
} from './application.dto';

@Controller('miniapp/applications')
export class MiniappApplicationController {
  constructor(
    @Inject(MiniappApplicationApplicationService)
    private readonly applicationService: MiniappApplicationApplicationService,
  ) {}

  @Post('precheck')
  precheck(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappApplicationPrecheckRequestDto,
  ): ApiResponseDto<MiniappApplicationPrecheckResultDto> {
    return ok(this.applicationService.precheck({ userId }, body));
  }

  @Post()
  async create(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappApplicationCreateRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationCreateResultDto>> {
    return ok(await this.applicationService.create({ userId }, body));
  }
}
