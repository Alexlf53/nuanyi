import { Injectable } from '@nestjs/common';

import type { MarketingContactLeadRecord } from './marketing-contact-lead.contracts';
import { MarketingContactLeadDomainService } from './marketing-contact-lead.domain-service';
import {
  MarketingContactLeadRegistration,
  MarketingContactLeadRegistrationPrismaRepository,
} from './marketing-contact-lead-registration.prisma-repository';

@Injectable()
export class MarketingContactLeadRegistrationDomainService {
  constructor(
    private readonly leadService: MarketingContactLeadDomainService,
    private readonly repository: MarketingContactLeadRegistrationPrismaRepository,
  ) {}

  async submit(
    input: Omit<MarketingContactLeadRecord, 'leadId' | 'status' | 'statusStartedAt' | 'createdAt' | 'updatedAt' | 'followRecords'>,
    registration: MarketingContactLeadRegistration,
  ): Promise<MarketingContactLeadRecord> {
    const lead = this.leadService.createRecord(input);
    await this.repository.createRegistered(lead, registration);
    return lead;
  }
}
