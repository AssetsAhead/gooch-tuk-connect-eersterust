import { describe, it, expect, beforeEach, vi } from 'vitest';
import { buildHailRide, savePendingHail, takePendingHail, hasPendingHail } from './hailRequest';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.mocked(localStorage.getItem).mockImplementation((k: string) => store.get(k) ?? null);
  vi.mocked(localStorage.setItem).mockImplementation((k: string, v: string) => { store.set(k, v); });
  vi.mocked(localStorage.removeItem).mockImplementation((k: string) => { store.delete(k); });
});

const from = { label: 'My current location (GPS pin)', source: 'gps' as const, lat: -25.7012345, lng: 28.3198765 };
const to = { label: 'SAMPFAM', source: 'hub' as const, locationId: 'sampfam', detail: 'Hans Coverdale Rd East' };

describe('Hail now request', () => {
  it('sends the chosen pickup and drop-off at the R15 fare', () => {
    expect(buildHailRide({ from, to })).toEqual({
      pickupLocation: 'My Location (-25.70123, 28.31988)',
      destination: 'SAMPFAM (Hans Coverdale Rd East)',
      rideType: 'hail',
      price: 15,
    });
  });

  it('keeps a typed street exactly as the commuter confirmed it', () => {
    const typed = { label: 'Some Street, Nantes', source: 'sector' as const, locationId: 'nantes' };
    expect(buildHailRide({ from: typed, to }).pickupLocation).toBe('Some Street, Nantes');
  });

  it('keeps the choice through sign-in and sends it only once', () => {
    savePendingHail({ from, to }, 1_000);
    expect(hasPendingHail(2_000)).toBe(true);
    expect(takePendingHail(2_000)).toEqual({ from, to });
    expect(takePendingHail(3_000)).toBeNull();
  });

  it('forgets a choice older than 15 minutes', () => {
    savePendingHail({ from, to }, 0);
    expect(takePendingHail(16 * 60 * 1000)).toBeNull();
  });
});
