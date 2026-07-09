import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { MarketingContactLeadDomainService } from '../../../domain/marketing-contact-leads/marketing-contact-lead.domain-service';
import type {
  CreateMarketingContactLeadRequestDto,
  CreateMarketingContactLeadResponseDto,
} from './contact-lead.dto';

@Injectable()
export class MarketingContactLeadApplicationService {
  constructor(
    @Inject(MarketingContactLeadDomainService)
    private readonly domainService: MarketingContactLeadDomainService,
  ) {}

  async create(body: CreateMarketingContactLeadRequestDto): Promise<CreateMarketingContactLeadResponseDto> {
    if (body.identity !== 'enterprise' && body.identity !== 'jobseeker') {
      throw new BadRequestException('官网线索身份无效');
    }

    if (body.identity === 'enterprise') {
      const lead = await this.domainService.submit({
        identity: 'enterprise',
        phone: normalizePhone(body.phone),
        companyName: requireText(body.companyName, '企业名称不能为空'),
        contactName: requireText(body.contactName, '联系人不能为空'),
        position: requireText(body.position, '职位不能为空'),
      });
      return { leadId: lead.leadId, leadType: lead.identity };
    }

    const lead = await this.domainService.submit({
      identity: 'jobseeker',
      phone: normalizePhone(body.jobseekerPhone),
      jobseekerName: requireText(body.jobseekerName, '求职者姓名不能为空'),
      selfJobSeeking: requireText(body.selfJobSeeking, '求职需求不能为空'),
      disabilityType: requireText(body.disabilityType, '残疾类型不能为空'),
      disabilityLevel: requireText(body.disabilityLevel, '残疾等级不能为空'),
      hasCertificate: normalizeCertificateFlag(body.hasCertificate),
    });
    return { leadId: lead.leadId, leadType: lead.identity };
  }
}

function requireText(value: string | undefined, message: string): string {
  const normalized = value?.trim();
  if (!normalized) throw new BadRequestException(message);
  return normalized;
}

function normalizePhone(value: string | undefined): string {
  const normalized = value?.replace(/\s+/g, '').trim() ?? '';
  if (!/^1\d{10}$/.test(normalized)) {
    throw new BadRequestException('联系电话格式无效');
  }
  return normalized;
}

function normalizeCertificateFlag(value: boolean | string | undefined): boolean {
  if (typeof value === 'boolean') return value;
  const normalized = value?.trim();
  return normalized === '有' || normalized === 'true';
}
