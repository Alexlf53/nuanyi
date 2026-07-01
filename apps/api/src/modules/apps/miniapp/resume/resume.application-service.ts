import { Inject, Injectable } from '@nestjs/common';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { toPublicResume } from '../../resume-lead.mapper';
import { MiniappResumeDto, SaveMiniappResumeRequestDto } from './resume.dto';

@Injectable()
export class MiniappResumeApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  getCurrent(scope: { userId: string | undefined }): MiniappResumeDto {
    return toPublicResume(this.domainService.getCurrentResume(scope));
  }

  saveCurrent(scope: { userId: string | undefined }, body: SaveMiniappResumeRequestDto): MiniappResumeDto {
    return toPublicResume(this.domainService.saveCurrentResume(scope, body));
  }
}
