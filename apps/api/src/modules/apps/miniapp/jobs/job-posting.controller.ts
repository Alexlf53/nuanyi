import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { MiniappJobPostingApplicationService } from './job-posting.application-service';
import { MiniappJobPostingDto, MiniappJobPostingQueryDto } from './job-posting.dto';

@Controller('miniapp/jobs')
export class MiniappJobPostingController {
  constructor(
    @Inject(MiniappJobPostingApplicationService)
    private readonly applicationService: MiniappJobPostingApplicationService,
  ) {}

  @Get()
  list(
    @Query() query: MiniappJobPostingQueryDto,
  ): ApiResponseDto<PageResponseDto<MiniappJobPostingDto>> {
    return ok(this.applicationService.list(query));
  }

  @Get(':jobId')
  get(@Param('jobId') jobId: string): ApiResponseDto<MiniappJobPostingDto> {
    return ok(this.applicationService.get(jobId));
  }
}
