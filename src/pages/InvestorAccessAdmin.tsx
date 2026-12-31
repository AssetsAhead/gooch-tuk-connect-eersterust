import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function InvestorAccessAdmin() {
  const client = useQueryClient();
  const members = useQuery({ queryKey: ['investor-members-admin'], queryFn: async () => {
    const { data, error } = await supabase.from('investor_members').select('*').order('accepted_at', { ascending: false });
    if (error) throw error; return data;
  } });
  const history = useQuery({ queryKey: ['investor-history'], queryFn: async () => {
    const { data, error } = await supabase.from('investor_nda_acceptances').select('id,full_name,email,company,accepted_at').order('accepted_at', { ascending: false });
    if (error) throw error; return data;
  } });
  const access = useMutation({ mutationFn: async ({ id, revoke }: { id: string; revoke: boolean }) => {
    const { data, error } = await supabase.from('investor_members').update({ revoked_at: revoke ? new Date().toISOString() : null }).eq('id', id).select('id').single();
    if (error || !data) throw error || new Error('Access did not update');
  }, onSuccess: () => { client.invalidateQueries({ queryKey: ['investor-members-admin'] }); toast.success('Investor access updated'); }, onError: () => toast.error('Could not update access') });
  return <div className="max-w-5xl mx-auto p-4 py-8 space-y-6"><h1 className="text-3xl font-bold">Investor Access</h1>
    <p>Investors register with a verified account and accept the terms. You can remove their access here. Old invitation codes no longer work.</p>
    <Button variant="outline" onClick={() => { members.refetch(); history.refetch(); }}>Refresh</Button>
    <Card><CardHeader><CardTitle>Registered investors</CardTitle></CardHeader><CardContent className="space-y-4">
      {members.isPending && <p>Loading investors…</p>}{members.isError && <p role="alert">Could not load investors.</p>}
      {members.data?.length === 0 && <p>No registered investors yet.</p>}
      {members.data?.map(m => <div key={m.id} className="border rounded-lg p-4 flex flex-wrap justify-between gap-4"><div><p className="font-semibold">{m.full_name}</p><p>{m.email} {m.company && `· ${m.company}`}</p><p className="text-sm text-muted-foreground">Accepted {new Date(m.accepted_at).toLocaleString('en-ZA')} · {m.revoked_at ? 'Access removed' : 'Active'}</p></div><Button variant="outline" disabled={access.isPending} onClick={() => access.mutate({ id: m.id, revoke: !m.revoked_at })}>{m.revoked_at ? 'Restore access' : 'Remove access'}</Button></div>)}
    </CardContent></Card>
    <Card><CardHeader><CardTitle>Earlier room entries (read-only)</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm text-muted-foreground">These old entries no longer grant access. Each person must register.</p>{history.isError && <p role="alert">Could not load earlier entries.</p>}{history.data?.map(h => <div key={h.id} className="border-b pb-2"><p>{h.full_name} · {h.email}</p><p className="text-sm">{new Date(h.accepted_at).toLocaleString('en-ZA')}</p></div>)}</CardContent></Card>
  </div>;
}
