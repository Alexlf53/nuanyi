import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MarketingContactLeadApplicationService } from './contact-lead.application-service';
import type {
  CreateMarketingContactLeadRequestDto,
  CreateMarketingContactLeadResponseDto,
} from './contact-lead.dto';

@Controller('marketing/contact-leads')
export class MarketingContactLeadController {
  constructor(
    @Inject(MarketingContactLeadApplicationService)
    private readonly applicationService: MarketingContactLeadApplicationService,
  ) {}

  @Post()
  async create(
    @Body() body: CreateMarketingContactLeadRequestDto,
  ): Promise<ApiResponseDto<CreateMarketingContactLeadResponseDto>> {
    return ok(await this.applicationService.create(body));
  }
}
