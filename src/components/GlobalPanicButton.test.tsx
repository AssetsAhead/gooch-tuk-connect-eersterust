import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { GlobalPanicButton } from './GlobalPanicButton';

const mocks = vi.hoisted(() => ({ broadcast: vi.fn(), toast: vi.fn(), user: null as null | { id: string } }));
vi.mock('@/hooks/useSecureAuth', () => ({ useSecureAuth: () => ({ user: mocks.user }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock('@/hooks/useMarshalRadio', () => ({ sendEmergencyBroadcast: mocks.broadcast }));

beforeEach(() => {
  cleanup();
  localStorage.clear();
  mocks.user = null;
  mocks.broadcast.mockReset();
  mocks.toast.mockReset();
});

describe('panic access without an account', () => {
  it.each(['/', '/auth', '/register-complete', '/hail'])('offers emergency calling on %s without sending an alert', (path) => {
    window.history.replaceState({}, '', path);
    render(<GlobalPanicButton />);
    fireEvent.click(screen.getByRole('button', { name: 'Panic — emergency help' }));
    expect(screen.getByRole('link', { name: 'Call 112 — National Emergency' })).toHaveAttribute('href', 'tel:112');
    expect(screen.queryByRole('button', { name: 'YES - SEND EMERGENCY ALERT' })).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(mocks.broadcast).not.toHaveBeenCalled();
    expect(mocks.toast).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('keeps the existing broadcast confirmation for signed-in users', () => {
    mocks.user = { id: 'signed-in-user' };
    render(<GlobalPanicButton />);
    fireEvent.click(screen.getByRole('button', { name: 'Panic — emergency help' }));
    expect(screen.getByRole('button', { name: 'YES - SEND EMERGENCY ALERT' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call 112 — National Emergency' })).toHaveAttribute('href', 'tel:112');
    expect(mocks.broadcast).not.toHaveBeenCalled();
  });
});