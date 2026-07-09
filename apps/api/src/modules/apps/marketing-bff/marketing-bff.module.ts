import { Module } from '@nestjs/common';
import { MarketingContactLeadApplicationService } from '../marketing/contact-leads/contact-lead.application-service';
import { MarketingContactLeadController } from '../marketing/contact-leads/contact-lead.controller';
import { MarketingContactLeadsDomainModule } from '../../domain/marketing-contact-leads/marketing-contact-leads.module';

@Module({
  imports: [MarketingContactLeadsDomainModule],
  controllers: [MarketingContactLeadController],
  providers: [MarketingContactLeadApplicationService],
})
export class MarketingBffModule {}
