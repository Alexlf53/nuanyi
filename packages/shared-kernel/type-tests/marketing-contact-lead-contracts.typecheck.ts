import {
  type CreateMarketingContactLeadResponseDto,
  type MarketingContactLeadRegistrationSurfaceDto,
} from '../src';

const registrationSurface: MarketingContactLeadRegistrationSurfaceDto = 'enterprise';
const response: CreateMarketingContactLeadResponseDto = {
  leadId: 'marketing-lead-1',
  leadType: 'enterprise',
  registrationSurface,
};

void response;
