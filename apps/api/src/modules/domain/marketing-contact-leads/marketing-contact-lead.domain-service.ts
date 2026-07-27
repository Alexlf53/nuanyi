import { Injectable } from '@nestjs/common';
import { DeliveryLeadStatus } from '@nuanyi/shared-kernel';
import type { MarketingContactLeadRecord, MarketingContactLeadRepositoryPort } from './marketing-contact-lead.contracts';

@Injectable()
export class MarketingContactLeadDomainService {
  constructor(private readonly repository: MarketingContactLeadRepositoryPort) {}

  createRecord(input: Omit<MarketingContactLeadRecord, 'leadId' | 'status' | 'statusStartedAt' | 'createdAt' | 'updatedAt' | 'followRecords'>): MarketingContactLeadRecord {
    const now = new Date().toISOString();
    return {
      ...input,
      leadId: `marketing-lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      status: DeliveryLeadStatus.PendingAssignment,
      statusStartedAt: now,
      createdAt: now,
      updatedAt: now,
      followRecords: [],
    };
  }

  submit(input: Omit<MarketingContactLeadRecord, 'leadId' | 'status' | 'statusStartedAt' | 'createdAt' | 'updatedAt' | 'followRecords'>) {
    return this.repository.create(this.createRecord(input));
  }

  list(query: Parameters<MarketingContactLeadRepositoryPort['list']>[0]) {
    return this.repository.list(query);
  }

  async getById(leadId: string) {
    const lead = await this.repository.getById(leadId);
    if (!lead) throw new Error('Marketing contact lead not found');
    return lead;
  }

  async assign(leadId: string, assignedTo: string) {
    const lead = await this.getById(leadId);
    if (lead.status === DeliveryLeadStatus.Completed) throw new Error('Completed lead cannot be assigned');
    const now = new Date().toISOString();
    return this.repository.update({
      ...lead,
      status: DeliveryLeadStatus.PendingFollow,
      assignedTo,
      assignedStaffId: assignedTo,
      latestRemark: '线索已分配，待跟进',
      statusStartedAt: now,
      updatedAt: now,
    });
  }

  async follow(
    leadId: string,
    input: { operatorId: string; contactTarget: 'enterprise' | 'jobseeker'; note?: string; nextFollowAt?: string },
  ) {
    const lead = await this.getById(leadId);
    if (lead.status === DeliveryLeadStatus.Completed) throw new Error('Completed lead cannot be followed');
    const now = new Date().toISOString();
    return this.repository.update(
      {
        ...lead,
        status: DeliveryLeadStatus.Following,
        latestRemark: input.note ?? lead.latestRemark,
        statusStartedAt: now,
        updatedAt: now,
      },
      {
        followId: `marketing-follow-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        contactTarget: input.contactTarget,
        contactResult: 'follow_recorded',
        note: input.note,
        nextFollowAt: input.nextFollowAt,
        operatorId: input.operatorId,
        createdAt: now,
      },
    );
  }

  async complete(leadId: string, completionReason: string) {
    const lead = await this.getById(leadId);
    const now = new Date().toISOString();
    return this.repository.update({
      ...lead,
      status: DeliveryLeadStatus.Completed,
      completionReason,
      statusStartedAt: now,
      updatedAt: now,
    });
  }
}
