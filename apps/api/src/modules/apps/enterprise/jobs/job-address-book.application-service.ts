import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  EnterpriseJobAddressDto,
  EnterpriseJobAddressListDto,
  SaveEnterpriseJobAddressRequestDto,
} from '@nuanyi/shared-kernel';

import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { EnterpriseCompanyOnboardingApplicationService } from '../company-onboarding/company-onboarding.application-service';

const registeredAddressId = 'company-registered-address';

@Injectable()
export class EnterpriseJobAddressBookApplicationService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EnterpriseSessionService) private readonly enterpriseSessionService: EnterpriseSessionService,
    @Inject(EnterpriseCompanyOnboardingApplicationService)
    private readonly onboardingService: EnterpriseCompanyOnboardingApplicationService,
  ) {}

  async list(requestContext: RequestContext): Promise<EnterpriseJobAddressListDto> {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    const [profile, addresses] = await Promise.all([
      this.onboardingService.getCompanyProfile(requestContext),
      this.prisma.companyJobAddress.findMany({
        where: { companyId: session.companyId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    const registered = profile?.company.registeredAddress
      ? toRegisteredAddress(profile.company.registeredAddress)
      : null;

    return {
      items: [
        ...(registered ? [registered] : []),
        ...addresses.map(toAddressDto),
      ],
    };
  }

  async create(
    requestContext: RequestContext,
    input: SaveEnterpriseJobAddressRequestDto,
  ): Promise<EnterpriseJobAddressDto> {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    const values = normalizeAddressInput(input);
    const address = await this.prisma.companyJobAddress.create({
      data: { companyId: session.companyId, ...values },
    });
    return toAddressDto(address);
  }

  async update(
    addressId: string,
    requestContext: RequestContext,
    input: SaveEnterpriseJobAddressRequestDto,
  ): Promise<EnterpriseJobAddressDto> {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    const address = await this.findOwnedAddress(addressId, session.companyId);
    const values = normalizeAddressInput(input);
    const saved = await this.prisma.companyJobAddress.update({ where: { id: address.id }, data: values });
    return toAddressDto(saved);
  }

  async delete(addressId: string, requestContext: RequestContext): Promise<{ deleted: true }> {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    const address = await this.findOwnedAddress(addressId, session.companyId);
    await this.prisma.companyJobAddress.delete({ where: { id: address.id } });
    return { deleted: true };
  }

  private async findOwnedAddress(addressId: string, companyId: string) {
    if (!addressId || addressId === registeredAddressId) {
      throw new NotFoundException('工作地址不存在');
    }
    const address = await this.prisma.companyJobAddress.findFirst({ where: { id: addressId, companyId } });
    if (!address) {
      throw new NotFoundException('工作地址不存在');
    }
    return address;
  }
}

function normalizeAddressInput(input: SaveEnterpriseJobAddressRequestDto) {
  const label = requiredText(input.label, '地址名称不能为空', 12);
  const address = requiredText(input.address, '详细地址不能为空', 30);
  if (!Array.isArray(input.regionPath) || input.regionPath.length !== 3) {
    throw new BadRequestException('所在地区必须选择到区县');
  }
  const [province, city, district] = input.regionPath.map((value) => requiredText(value, '所在地区不能为空', 40));
  return { label, province, city, district, address };
}

function requiredText(value: unknown, message: string, maxLength: number) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) {
    throw new BadRequestException(message);
  }
  if (text.length > maxLength) {
    throw new BadRequestException(`${message.replace('不能为空', '')}不能超过 ${maxLength} 个字`);
  }
  return text;
}

function toRegisteredAddress(value: string): EnterpriseJobAddressDto | null {
  const address = value.trim();
  const municipality = address.match(/^(北京市|天津市|上海市|重庆市)(.+?(?:区|县|市))(.+)$/);
  if (municipality) {
    return {
      id: registeredAddressId,
      label: '公司注册地址',
      province: municipality[1],
      city: municipality[1],
      district: municipality[2],
      address: municipality[3],
      isRegisteredAddress: true,
    };
  }
  const matched = address.match(/^(.+?(?:省|自治区|特别行政区))(.+?(?:自治州|市|盟))(.+?(?:区|县|市))(.+)$/);
  if (!matched) {
    return null;
  }
  return {
    id: registeredAddressId,
    label: '公司注册地址',
    province: matched[1],
    city: matched[2],
    district: matched[3],
    address: matched[4],
    isRegisteredAddress: true,
  };
}

function toAddressDto(address: {
  id: string;
  label: string;
  province: string;
  city: string;
  district: string;
  address: string;
}): EnterpriseJobAddressDto {
  return {
    id: address.id,
    label: address.label,
    province: address.province,
    city: address.city,
    district: address.district,
    address: address.address,
    isRegisteredAddress: false,
  };
}
