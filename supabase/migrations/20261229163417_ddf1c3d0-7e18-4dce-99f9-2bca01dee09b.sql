ALTER TABLE public.rides DROP CONSTRAINT IF EXISTS rides_passenger_id_fkey;
ALTER TABLE public.rides DROP CONSTRAINT IF EXISTS rides_driver_id_fkey;
CREATE INDEX IF NOT EXISTS rides_passenger_id_status_idx ON public.rides (passenger_id, status);