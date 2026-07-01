import { Module } from '@nestjs/common';
import { ResumeLeadDomainService } from './resume-lead.domain-service';
import { ResumeLeadRepository } from './resume-lead.repository';

@Module({
  providers: [ResumeLeadRepository, ResumeLeadDomainService],
  exports: [ResumeLeadDomainService],
})
export class ApplicationsDomainModule {}
