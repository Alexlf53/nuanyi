import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import { MarketingContactLeadRegistrationDomainService } from '../../../domain/marketing-contact-leads/marketing-contact-lead-registration.domain-service';
import { MarketingContactLeadPhoneConflictError } from '../../../domain/marketing-contact-leads/marketing-contact-lead-registration.prisma-repository';
import type {
  CreateMarketingContactLeadRequestDto,
  CreateMarketingContactLeadResponseDto,
} from './contact-lead.dto';

@Injectable()
export class MarketingContactLeadApplicationService {
  constructor(
    @Inject(MarketingContactLeadRegistrationDomainService)
    private readonly domainService: MarketingContactLeadRegistrationDomainService,
  ) {}

  async create(body: CreateMarketingContactLeadRequestDto): Promise<CreateMarketingContactLeadResponseDto> {
    if (body.identity !== 'enterprise' && body.identity !== 'jobseeker') {
      throw new BadRequestException('官网线索身份无效');
    }

    if (body.identity === 'enterprise') {
      return this.submitEnterprise(body);
    }

    return this.submitJobseeker(body);
  }

  private async submitEnterprise(body: CreateMarketingContactLeadRequestDto): Promise<CreateMarketingContactLeadResponseDto> {
    const contactName = requireText(body.contactName, '联系人不能为空');
    try {
      const lead = await this.domainService.submit({
        identity: 'enterprise',
        phone: normalizePhone(body.phone),
        companyName: requireText(body.companyName, '企业名称不能为空'),
        contactName,
        position: normalizeOptionalText(body.position),
      }, { registrationSurface: 'enterprise', displayName: contactName });
      return { leadId: lead.leadId, leadType: lead.identity, registrationSurface: 'enterprise' };
    } catch (error) {
      if (error instanceof MarketingContactLeadPhoneConflictError) {
        throw new ConflictException('手机号已注册公司端');
      }
      throw error;
    }
  }

  private async submitJobseeker(body: CreateMarketingContactLeadRequestDto): Promise<CreateMarketingContactLeadResponseDto> {
    const jobseekerName = requireText(body.jobseekerName, '求职者姓名不能为空');
    const phone = normalizePhone(body.jobseekerPhone);
    const disabilityType = requireText(body.disabilityType, '残疾类型不能为空');
    const disabilityLevel = requireText(body.disabilityLevel, '残疾等级不能为空');
    try {
      const lead = await this.domainService.submit({
        identity: 'jobseeker',
        phone,
        jobseekerName,
        selfJobSeeking: requireText(body.selfJobSeeking, '求职需求不能为空'),
        disabilityType,
        disabilityLevel,
        hasCertificate: normalizeCertificateFlag(body.hasCertificate),
      }, {
        registrationSurface: 'miniapp',
        displayName: jobseekerName,
        miniappProfile: { name: jobseekerName, phone, disabilityType, disabilityLevel },
      });
      return { leadId: lead.leadId, leadType: lead.identity, registrationSurface: 'miniapp' };
    } catch (error) {
      if (error instanceof MarketingContactLeadPhoneConflictError) {
        throw new ConflictException('手机号已注册小程序');
      }
      throw error;
    }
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

function normalizeOptionalText(value: string | undefined): string | undefined {
  const normalized = value?.trim();
  return normalized || undefined;
}

function normalizeCertificateFlag(value: boolean | string | undefined): boolean {
  if (typeof value === 'boolean') return value;
  const normalized = value?.trim();
  return normalized === '有' || normalized === 'true';
}
