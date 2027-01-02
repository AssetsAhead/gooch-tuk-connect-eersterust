import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { SecurityProvider } from './SecurityProvider';
import { GlobalPanicButton } from '../GlobalPanicButton';

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'test-user' } }) }));
vi.mock('@/hooks/useSecureAuth', () => ({ useSecureAuth: () => ({ user: { id: 'test-user' } }) }));
vi.mock('@/hooks/useSecurityMonitoring', () => ({ useSecurityMonitoring: vi.fn() }));
vi.mock('./SessionMonitor', () => ({ SessionMonitor: () => <span>Session monitoring</span> }));
vi.mock('./PanicTrigger', () => ({ PanicTrigger: () => <button>Duplicate panic</button> }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/hooks/useMarshalRadio', () => ({ sendEmergencyBroadcast: vi.fn() }));

afterEach(cleanup);

it('keeps one floating panic control for signed-in users without removing session monitoring', () => {
  render(<SecurityProvider><GlobalPanicButton /></SecurityProvider>);
  expect(screen.getAllByRole('button', { name: 'Panic — emergency help' })).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Duplicate panic' })).not.toBeInTheDocument();
  expect(screen.getByText('Session monitoring')).toBeInTheDocument();
});