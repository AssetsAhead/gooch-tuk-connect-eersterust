/** Pages only admins may open. Keep them out of the sitemap and llms.txt. */
export const ADMIN_ONLY_PATHS = [
  "/cipc-tracker",
  "/operating-license-application",
  "/form-9a",
  "/regulatory-registration",
  "/insurance-shortlist",
  "/patent-state-machine",
] as const;

/** Investor-room pages: admins, or anyone who entered the room and accepted the confidentiality terms. */
export const INVESTOR_ROOM_PATHS = [
  "/dot-presentation",
  "/franchise-options",
  "/cost-breakdown",
  "/compliance",
  "/investor/bare-minimum",
] as const;

/** Working screens for staff roles (admins always get in). */
export const STAFF_ONLY_PATHS = ["/fleet-vehicles", "/dashcam", "/marshal-radio"] as const;

export const PRIVATE_PATHS: readonly string[] = [...ADMIN_ONLY_PATHS, ...INVESTOR_ROOM_PATHS, ...STAFF_ONLY_PATHS];
