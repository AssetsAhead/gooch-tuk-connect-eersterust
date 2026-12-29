import { describe, it, expect } from 'vitest';
import { nextDriverAction, isActiveRideStatus } from './rideFlow';

describe('driver ride flow', () => {
  it('lets a driver accept a ride that was sent to them', () => {
    expect(nextDriverAction('requested')).toEqual({ label: 'Accept Ride', nextStatus: 'accepted' });
  });

  it('walks an accepted ride to Complete Trip', () => {
    let status: string = 'requested';
    const labels: string[] = [];
    for (let action = nextDriverAction(status); action; action = nextDriverAction(status)) {
      labels.push(action.label);
      status = action.nextStatus;
    }
    expect(labels).toEqual(['Accept Ride', 'Start Trip', 'Complete Trip']);
    expect(status).toBe('completed');
  });

  it('offers nothing once a ride is over', () => {
    expect(nextDriverAction('completed')).toBeNull();
    expect(nextDriverAction('cancelled')).toBeNull();
    expect(isActiveRideStatus('completed')).toBe(false);
    expect(isActiveRideStatus('requested')).toBe(true);
  });
});
