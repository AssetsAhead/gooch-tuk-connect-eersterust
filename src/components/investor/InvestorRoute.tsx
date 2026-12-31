import { ReactNode, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { investorDecision } from '@/lib/investorAccess';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface InvestorAccessSession { fullName: string; company: string; email: string; acceptedAt: string }
export function InvestorRoute({ children }: { children: ReactNode | ((s: InvestorAccessSession) => ReactNode) }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState('');
  const status = useQuery({
    queryKey: ['investor-membership', user?.id], enabled: !!user,
    staleTime: 0, refetchOnMount: 'always', refetchOnWindowFocus: true, refetchInterval: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('investor-access', { body: { action: 'status' } });
      if (error || data?.error) throw new Error(data?.error || 'Could not check investor access');
      return data as { admin?: boolean; verified: boolean; member: { full_name: string; company: string; email: string; accepted_at: string; revoked_at: string | null } | null };
    },
  });
  const join = useMutation({ mutationFn: async () => {
    const { data, error } = await supabase.functions.invoke('investor-access', { body: { action: 'join', fullName, company, agreed } });
    if (error || !data?.joined) throw new Error(data?.error || 'Could not register your investor access');
  }, onSuccess: () => status.refetch() });
  if (loading) return <p className="p-8">Checking your account…</p>;
  if (!user) return <Navigate to={`/auth?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (status.isPending) return <p className="p-8">Checking investor access…</p>;
  if (status.isError) return <div className="p-8"><p role="alert">Could not check investor access.</p><Button onClick={() => status.refetch()}>Try again</Button></div>;
  const d = status.data;
  const decision = investorDecision(true, !!d.admin, d.verified, d.member);
  if (decision === 'enter') {
    const s = { fullName: d.member?.full_name || user.email || 'Administrator', company: d.member?.company || '', email: user.email || '', acceptedAt: d.member?.accepted_at || new Date().toISOString() };
    return <>{typeof children === 'function' ? children(s) : children}</>;
  }
  return <div className="min-h-screen flex items-center justify-center p-4"><Card className="w-full max-w-lg">
    <CardHeader><CardTitle>Investor registration</CardTitle></CardHeader><CardContent className="space-y-4">
    {decision === 'revoked' ? <p role="alert">Your investor access has been removed. Contact Malcolm Johnston to discuss access.</p> : decision === 'verify' ? <><p role="alert">Verify your email through a link before your first investor entry. You can also sign out and use Google.</p><Button onClick={async () => {
      const { error } = await supabase.auth.signInWithOtp({ email: user.email!, options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth?next=${encodeURIComponent(location.pathname)}` } });
      setVerificationMessage(error ? error.message : 'Check your email and open the verification link, then continue here.');
    }}>Send verification link</Button><Button variant="outline" onClick={() => supabase.auth.signOut()}>Sign out and use Google</Button>{verificationMessage && <p role="status">{verificationMessage}</p>}</> : <form className="space-y-4" onSubmit={e => { e.preventDefault(); join.mutate(); }}>
      <p>Signed in as {user.email}. Accept the terms once to enter without waiting for approval.</p>
      <Label htmlFor="investor-name">Full name</Label><Input id="investor-name" value={fullName} onChange={e => setFullName(e.target.value)} required minLength={2} maxLength={120} />
      <Label htmlFor="investor-company">Company or fund (optional)</Label><Input id="investor-company" value={company} onChange={e => setCompany(e.target.value)} maxLength={160} />
      <div className="rounded-lg border p-4 text-sm space-y-2"><p className="font-semibold">Confidentiality undertaking</p><p>Information is confidential and proprietary to Mobility One (Pty) Ltd t/a PoortLink, including TukConnect and MojaRide, solely for evaluating an investment. Do not disclose, copy, distribute, share your account or use it for any other purpose. Keep it confidential for 24 months. No intellectual property licence is granted. Projections are estimates, not guarantees.</p><p>Your account, name, company and time of acceptance are recorded. Malcolm is notified when you join.</p></div>
      <div className="flex gap-3"><Checkbox id="investor-agree" checked={agreed} onCheckedChange={v => setAgreed(v === true)} /><Label htmlFor="investor-agree">I accept these confidentiality terms.</Label></div>
      {join.isError && <p role="alert">{join.error.message}</p>}
      <Button type="submit" disabled={!agreed || fullName.trim().length < 2 || join.isPending}>{join.isPending ? 'Registering…' : 'Accept and enter'}</Button>
    </form>}
    </CardContent></Card></div>;
}
