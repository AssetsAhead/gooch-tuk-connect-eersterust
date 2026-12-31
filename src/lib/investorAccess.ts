export type InvestorDecision = 'signin' | 'enter' | 'terms' | 'revoked' | 'verify';
export function investorDecision(signedIn: boolean, admin: boolean, verified: boolean, member: { revoked_at: string | null } | null): InvestorDecision {
  if (!signedIn) return 'signin';
  if (admin) return 'enter';
  if (member?.revoked_at) return 'revoked';
  if (!verified) return 'verify';
  return member ? 'enter' : 'terms';
}
