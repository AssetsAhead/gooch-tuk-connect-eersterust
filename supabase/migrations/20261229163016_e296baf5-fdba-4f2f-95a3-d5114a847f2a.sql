CREATE POLICY "Drivers can view open ride requests"
ON public.rides FOR SELECT TO authenticated
USING (
  driver_id IS NULL
  AND (status)::text = 'requested'
  AND public.has_role(auth.uid(), 'driver')
);

CREATE POLICY "Drivers can claim open ride requests"
ON public.rides FOR UPDATE TO authenticated
USING (
  driver_id IS NULL
  AND (status)::text = 'requested'
  AND public.has_role(auth.uid(), 'driver')
)
WITH CHECK (
  driver_id = auth.uid()
  AND (status)::text = 'accepted'
);

CREATE INDEX IF NOT EXISTS rides_driver_id_status_idx ON public.rides (driver_id, status);