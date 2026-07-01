export interface MiniappResumeDto {
  resumeId: string;
  userId: string;
  basicInfo: {
    name?: string;
    mobile?: string;
    gender?: string;
    birthMonth?: string;
    highestEducation?: string;
    workYears?: string;
  };
  disabilityInfo: {
    disabilityType?: string;
    disabilityLevel?: string;
    disabilityAuthStatus?: string;
  };
  jobExpectations: Array<{
    expectationId: string;
    title: string;
    cities: string[];
    salaryExpectation?: string;
    industries?: string[];
  }>;
  experienceSummary: {
    educationExperiences: Array<{ school: string; degree?: string; major?: string }>;
    workExperiences: Array<{ company: string; title?: string; description?: string }>;
    skills: string[];
  };
  accessibilityTags: string[];
  attachments: Array<{
    attachmentId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    uploadedAt: string;
  }>;
  completion: {
    score: number;
    missingItems: string[];
  };
  completenessScore: number;
  missingRequiredFields: string[];
  updatedAt: string;
}

export interface SaveMiniappResumeRequestDto {
  basicInfo?: MiniappResumeDto['basicInfo'];
  disabilityInfo?: MiniappResumeDto['disabilityInfo'];
  jobExpectations?: MiniappResumeDto['jobExpectations'];
  educationExperiences?: MiniappResumeDto['experienceSummary']['educationExperiences'];
  workExperiences?: MiniappResumeDto['experienceSummary']['workExperiences'];
  skills?: string[];
  accessibilityTags?: string[];
}
