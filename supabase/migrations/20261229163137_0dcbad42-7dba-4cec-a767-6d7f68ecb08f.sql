DROP POLICY "Drivers can view open ride requests" ON public.rides;
DROP POLICY "Drivers can claim open ride requests" ON public.rides;

CREATE POLICY "Drivers can view open ride requests"
ON public.rides FOR SELECT TO authenticated
USING (
  driver_id IS NULL
  AND (status)::text = 'requested'
  AND (select public.has_role((select auth.uid()), 'driver'))
);

CREATE POLICY "Drivers can claim open ride requests"
ON public.rides FOR UPDATE TO authenticated
USING (
  driver_id IS NULL
  AND (status)::text = 'requested'
  AND (select public.has_role((select auth.uid()), 'driver'))
)
WITH CHECK (
  driver_id = (select auth.uid())
  AND (status)::text = 'accepted'
);