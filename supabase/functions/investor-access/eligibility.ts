export function verifiedInvestorIdentity(user: { email?: string; email_confirmed_at?: string; identities?: { provider: string }[] }, autoConfirm: boolean | null, methods: string[] = []): boolean {
  if (!user.email || !user.email_confirmed_at) return false;
  if (user.identities?.some(i => i.provider === 'google')) return true;
  // Password sessions and auto-confirmed signup are not proof. Require an email-specific method.
  // Generic "otp" also includes phone codes, so deliberately do not accept it here.
  return methods.includes('magiclink') || (autoConfirm === false && methods.includes('email/signup'));
}
