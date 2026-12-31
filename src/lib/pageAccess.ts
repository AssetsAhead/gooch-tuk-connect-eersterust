/** Working documents are visible only to real administrators. */
export const ADMIN_ONLY_PATHS = [
  '/cipc-tracker', '/operating-license-application', '/form-9a',
  '/regulatory-registration', '/insurance-shortlist', '/patent-state-machine',
  '/cost-breakdown', '/compliance', '/investor/bare-minimum', '/business-portal',
  '/dot-road-competency-pilot', '/remote', '/drive-to-own', '/drive-to-own/vs-moove',
] as const;
/** Verified registered investors who accepted the terms, or administrators. */
export const INVESTOR_ROOM_PATHS = [
  '/investor-room', '/investor', '/investor/r2m-fleet', '/investor/hardware-only',
  '/investor/scale-funding', '/investor/hybrid-funding', '/investor/eswatini',
  '/dot-presentation', '/franchise-options', '/pilot', '/legal/nda', '/legal/revenue-share',
] as const;
export const STAFF_ONLY_PATHS = ['/fleet-vehicles', '/dashcam', '/marshal-radio'] as const;
export const PRIVATE_PATHS: readonly string[] = [...ADMIN_ONLY_PATHS, ...INVESTOR_ROOM_PATHS, ...STAFF_ONLY_PATHS, '/investor-access'];
