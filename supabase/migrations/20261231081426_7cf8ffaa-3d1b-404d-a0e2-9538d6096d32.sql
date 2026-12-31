REVOKE ALL ON public.investor_members FROM anon, authenticated;
GRANT SELECT ON public.investor_members TO authenticated;
GRANT UPDATE (revoked_at) ON public.investor_members TO authenticated;
CREATE INDEX investor_members_accepted_at_idx ON public.investor_members (accepted_at DESC);