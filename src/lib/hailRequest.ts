import type { PickedLocation } from "@/components/hailing/SafeLocationPicker";

/** Standard per-person fare for a hail inside Eersterust, paid to the driver in cash or by card. */
export const HAIL_FARE_RAND = 15;

const PENDING_KEY = "quick_hail_v1";
const PENDING_MAX_AGE_MS = 15 * 60 * 1000;

export interface HailChoice {
  from: PickedLocation;
  to: PickedLocation;
}

/** How a picked place is written for the driver. A GPS pin keeps its coordinates so Maps can open it. */
export const describeLocation = (loc: PickedLocation): string => {
  if (loc.source === "gps" && loc.lat != null && loc.lng != null) {
    return `My Location (${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)})`;
  }
  return loc.source === "hub" && loc.detail ? `${loc.label} (${loc.detail})` : loc.label;
};

/** The ride a Hail now press sends: open to every driver on shift, at the standard fare. */
export const buildHailRide = ({ from, to }: HailChoice) => ({
  pickupLocation: describeLocation(from),
  destination: describeLocation(to),
  rideType: "hail",
  price: HAIL_FARE_RAND,
});

/** Keep the commuter's choice while they sign in. */
export const savePendingHail = (choice: HailChoice, now = Date.now()) => {
  localStorage.setItem(PENDING_KEY, JSON.stringify({ ...choice, at: now }));
};

const readPending = (now: number): HailChoice | null => {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const at = typeof parsed.at === "number" ? parsed.at : new Date(parsed.at).getTime();
    if (!parsed.from || !parsed.to || !(now - at < PENDING_MAX_AGE_MS)) return null;
    return { from: parsed.from, to: parsed.to };
  } catch {
    return null;
  }
};

export const hasPendingHail = (now = Date.now()): boolean => readPending(now) !== null;

/** Read the saved choice once and forget it, so a ride is never sent twice. */
export const takePendingHail = (now = Date.now()): HailChoice | null => {
  const choice = readPending(now);
  localStorage.removeItem(PENDING_KEY);
  return choice;
};
