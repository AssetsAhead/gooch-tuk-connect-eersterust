// The steps a driver takes a ride through, in order.
// requested -> accepted -> in_progress -> completed

export type DriverRideAction = {
  label: string;
  nextStatus: 'accepted' | 'in_progress' | 'completed';
};

export const ACTIVE_RIDE_STATUSES = ['requested', 'accepted', 'in_progress'] as const;

export const isActiveRideStatus = (status: string | null | undefined): boolean =>
  !!status && (ACTIVE_RIDE_STATUSES as readonly string[]).includes(status);

/** The one button a driver gets for a ride in this status, or null when the ride is over. */
export const nextDriverAction = (status: string | null | undefined): DriverRideAction | null => {
  switch (status) {
    case 'requested':
      return { label: 'Accept Ride', nextStatus: 'accepted' };
    case 'accepted':
      return { label: 'Start Trip', nextStatus: 'in_progress' };
    case 'in_progress':
      return { label: 'Complete Trip', nextStatus: 'completed' };
    default:
      return null;
  }
};
