import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton';

export function InvestorAuth({ next }: { next: string }) {
  const [register, setRegister] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const settings = useQuery({ queryKey: ['email-confirmation-settings'], queryFn: async () => {
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } });
    if (!res.ok) throw new Error('Could not check email registration');
    return await res.json() as { mailer_autoconfirm: boolean };
  } });
  const emailReady = settings.data?.mailer_autoconfirm === false;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      if (register) {
        if (!emailReady) throw new Error('Please use Google while email confirmation is unavailable.');
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth?next=${encodeURIComponent(next)}` } });
        if (error) throw error;
        // Never treat registration success as proof of ownership.
        if (data.session) { await supabase.auth.signOut(); throw new Error('Email confirmation is required. Please use Google.'); }
        setMessage('Check your email and confirm your account. Then sign in to continue.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not sign in'); }
    finally { setBusy(false); }
  };
  const reset = async () => {
    setBusy(true); setMessage('');
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setMessage(error ? error.message : 'Check your email for a password reset link.'); setBusy(false);
  };
  return <div className="min-h-screen flex items-center justify-center p-4"><Card className="w-full max-w-md"><CardHeader><CardTitle>Investor sign-in</CardTitle></CardHeader><CardContent className="space-y-5">
    <p>Register or sign in with a verified email account. Accept the confidentiality terms once, then enter without waiting for approval.</p>
    <GoogleAuthButton redirectPath={`/auth?next=${encodeURIComponent(next)}`} disabled={busy} />
    {!emailReady && <p className="text-sm text-muted-foreground">Email registration is currently unavailable. Continue with Google, or sign in to an existing account.</p>}
    <div className="flex gap-2"><Button variant={register ? 'default' : 'outline'} onClick={() => setRegister(true)}>Register</Button><Button variant={!register ? 'default' : 'outline'} onClick={() => setRegister(false)}>Sign in</Button></div>
    <form onSubmit={submit} className="space-y-3"><Label htmlFor="investor-email">Email address</Label><Input id="investor-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
    <Label htmlFor="investor-password">Password</Label><Input id="investor-password" type="password" autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
    <Button type="submit" className="w-full" disabled={busy || (register && !emailReady)}>{busy ? 'Please wait…' : register ? 'Create investor account' : 'Sign in to investor room'}</Button></form>
    {!register && <Button variant="link" disabled={!email || busy} onClick={reset}>Forgot password?</Button>}
    {message && <p role="status">{message}</p>}
  </CardContent></Card></div>;
}
