import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { InvestorRoute } from './InvestorRoute';
const fixtures = vi.hoisted(() => ({ status: { verified: true, member: null } as any, invoke: vi.fn() }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'test-account', email: 'test@example.com' }, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: fixtures.invoke }, auth: { signOut: vi.fn() } } }));
function open() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter><InvestorRoute><p>Investor material</p></InvestorRoute></MemoryRouter></QueryClientProvider>);
  return client;
}
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  cleanup(); fixtures.status = { verified: true, member: null }; fixtures.invoke.mockReset();
  fixtures.invoke.mockImplementation(async (_: string, options: any) => {
    if (options.body.action === 'join') {
      fixtures.status.member = { full_name: 'Verified Visitor', company: '', email: 'test@example.com', accepted_at: '2026-12-31', revoked_at: null };
      return { data: { joined: true }, error: null };
    }
    return { data: fixtures.status, error: null };
  });
});
describe('investor terms and membership screens', () => {
  it('records terms before opening material without owner approval', async () => {
    const client = open();
    expect(await screen.findByText('Investor registration')).toBeInTheDocument();
    expect(screen.queryByText('Investor material')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept and enter' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Verified Visitor' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'I accept these confidentiality terms.' }));
    fireEvent.click(screen.getByRole('button', { name: 'Accept and enter' }));
    expect(await screen.findByText('Investor material')).toBeInTheDocument();
    expect(fixtures.invoke).toHaveBeenCalledWith('investor-access', { body: { action: 'join', fullName: 'Verified Visitor', company: '', agreed: true } });
    client.clear();
  });
  it('does not ask existing members to accept again', async () => {
    fixtures.status.member = { full_name: 'Member', revoked_at: null };
    const client = open(); expect(await screen.findByText('Investor material')).toBeInTheDocument(); expect(screen.queryByText('Accept and enter')).not.toBeInTheDocument(); client.clear();
  });
  it('removing membership hides material and prevents self-rejoining', async () => {
    fixtures.status.member = { revoked_at: '2026-12-31' };
    const client = open(); expect(await screen.findByRole('alert')).toHaveTextContent('Your investor access has been removed'); expect(screen.queryByText('Investor material')).not.toBeInTheDocument(); expect(screen.queryByText('Accept and enter')).not.toBeInTheDocument(); client.clear();
  });
  it('real admins retain access without investor registration', async () => {
    fixtures.status = { admin: true, verified: true };
    const client = open(); expect(await screen.findByText('Investor material')).toBeInTheDocument(); client.clear();
  });
  it('unverified accounts cannot see the material', async () => {
    fixtures.status.verified = false;
    const client = open(); expect(await screen.findByRole('button', { name: 'Send verification link' })).toBeInTheDocument(); expect(screen.queryByText('Investor material')).not.toBeInTheDocument(); client.clear();
  });
});
