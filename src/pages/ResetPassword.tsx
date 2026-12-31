import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
export default function ResetPassword() {
  const navigate = useNavigate();
  const [recovery] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery');
  const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  if (!recovery) return <p className="p-8">Open the password reset link from your email to set a new password.</p>;
  return <form className="max-w-md mx-auto p-4 py-12 space-y-4" onSubmit={async e => { e.preventDefault(); setBusy(true); const { error } = await supabase.auth.updateUser({ password }); setBusy(false); if (error) setMessage(error.message); else navigate('/auth?next=%2Finvestor-room'); }}><h1 className="text-2xl font-bold">Set a new password</h1><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /><Button disabled={busy}>Save password</Button>{message && <p role="alert">{message}</p>}</form>;
}
