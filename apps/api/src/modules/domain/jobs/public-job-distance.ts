import type { JobPostingRecord, PublicJobViewerLocation } from './job-posting.contracts';

export function calculatePublicJobDistanceMeters(
  viewerLocation: PublicJobViewerLocation,
  job: Pick<JobPostingRecord, 'latitude' | 'longitude'>,
) {
  const viewerLatitudeRadians = degreesToRadians(viewerLocation.latitude);
  const jobLatitudeRadians = degreesToRadians(job.latitude);
  const latitudeDeltaRadians = degreesToRadians(job.latitude - viewerLocation.latitude);
  const longitudeDeltaRadians = degreesToRadians(job.longitude - viewerLocation.longitude);
  const haversine = Math.sin(latitudeDeltaRadians / 2) ** 2 +
    Math.cos(viewerLatitudeRadians) *
    Math.cos(jobLatitudeRadians) *
    Math.sin(longitudeDeltaRadians / 2) ** 2;

  return 6371000 * 2 * Math.asin(Math.sqrt(haversine));
}

export function formatPublicJobDistance(distanceMeters: number) {
  return distanceMeters < 1000
    ? `${Math.round(distanceMeters)}米`
    : `${(distanceMeters / 1000).toFixed(1)}千米`;
}

function degreesToRadians(value: number) {
  return value * (Math.PI / 180);
}
