import { Body, Controller, Get, Headers, Inject, Put } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappResumeApplicationService } from './resume.application-service';
import { MiniappResumeDto, SaveMiniappResumeRequestDto } from './resume.dto';

@Controller('miniapp/resume')
export class MiniappResumeController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly applicationService: MiniappResumeApplicationService,
  ) {}

  @Get('current')
  getCurrent(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappResumeDto> {
    return ok(this.applicationService.getCurrent({ userId }));
  }

  @Put('current')
  saveCurrent(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: SaveMiniappResumeRequestDto,
  ): ApiResponseDto<MiniappResumeDto> {
    return ok(this.applicationService.saveCurrent({ userId }, body));
  }
}
