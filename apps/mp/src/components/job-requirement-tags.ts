const UNRESTRICTED_REQUIREMENTS = new Set(['不限', '学历不限', '经验不限']);

export function getJobRequirementTags(educationRequirement: string, experienceRequirement: string) {
  return [educationRequirement, experienceRequirement].filter((requirement) => !UNRESTRICTED_REQUIREMENTS.has(requirement));
}
