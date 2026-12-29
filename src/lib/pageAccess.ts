/** Pages that only the right signed-in people may open. Keep them out of the sitemap and llms.txt. */
export const ADMIN_ONLY_PATHS = [
  "/cipc-tracker",
  "/operating-license-application",
  "/form-9a",
  "/compliance",
  "/regulatory-registration",
  "/insurance-shortlist",
  "/patent-state-machine",
  "/cost-breakdown",
  "/investor/bare-minimum",
  "/dot-presentation",
  "/franchise-options",
] as const;

/** Working screens for staff roles (admins always get in). */
export const STAFF_ONLY_PATHS = ["/fleet-vehicles", "/dashcam", "/marshal-radio"] as const;

export const PRIVATE_PATHS: readonly string[] = [...ADMIN_ONLY_PATHS, ...STAFF_ONLY_PATHS];
