import { describe, it, expect } from 'vitest';
import { investorDecision } from './investorAccess';
import { verifiedInvestorIdentity } from '../../supabase/functions/investor-access/eligibility';
describe('registered investor access', () => {
  it('requires sign in', () => expect(investorDecision(false, false, false, null)).toBe('signin'));
  it('requires proven email', () => expect(investorDecision(true, false, false, null)).toBe('verify'));
  it('requires terms on first entry', () => expect(investorDecision(true, false, true, null)).toBe('terms'));
  it('admits a verified member', () => expect(investorDecision(true, false, true, { revoked_at: null })).toBe('enter'));
  it('never lets revoked investors rejoin', () => expect(investorDecision(true, false, true, { revoked_at: '2026-12-31' })).toBe('revoked'));
  it('keeps real admin access', () => expect(investorDecision(true, true, false, null)).toBe('enter'));
  it('does not trust auto-confirmed emails', () => expect(verifiedInvestorIdentity({ email: 'test@example.com', email_confirmed_at: 'today' }, true)).toBe(false));
  it('accepts a confirmed email with confirmation enabled', () => expect(verifiedInvestorIdentity({ email: 'test@example.com', email_confirmed_at: 'today' }, false, ['magiclink'])).toBe(true));
  it('does not accept an unconfirmed email', () => expect(verifiedInvestorIdentity({ email: 'test@example.com' }, false)).toBe(false));
  it('accepts Google verified accounts even with auto-confirm on', () => expect(verifiedInvestorIdentity({ email: 'test@example.com', email_confirmed_at: 'today', identities: [{ provider: 'google' }] }, true)).toBe(true));
  it('rejects legacy auto-confirmed password accounts even after configuration changes', () => expect(verifiedInvestorIdentity({ email: 'test@example.com', email_confirmed_at: 'today' }, false, ['password'])).toBe(false));
  it('rejects phone OTP as email proof', () => expect(verifiedInvestorIdentity({ email: 'test@example.com', email_confirmed_at: 'today' }, false, ['otp'])).toBe(false));
  it('fails closed when confirmation settings unavailable', () => expect(verifiedInvestorIdentity({ email: 'test@example.com', email_confirmed_at: 'today' }, null)).toBe(false));
});
