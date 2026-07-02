import {
  profileCommonActions,
  profileOverview,
  profileSettings,
} from './mp-fixture';

export function getProfileOverview() {
  return {
    profile: profileOverview,
    commonActions: profileCommonActions,
    settings: profileSettings
  };
}
