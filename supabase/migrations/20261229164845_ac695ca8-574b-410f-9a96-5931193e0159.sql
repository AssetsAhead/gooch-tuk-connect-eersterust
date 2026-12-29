-- ===== Storage: driver-documents =====
DROP POLICY IF EXISTS "Users can view their driver documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their driver documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload driver documents" ON storage.objects;

CREATE POLICY "Driver documents: read by driver, their owner or admin" ON storage.objects
FOR SELECT TO authenticated USING (
  bucket_id = 'driver-documents' AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
    OR EXISTS (SELECT 1 FROM public.vehicles v WHERE v.owner_id = (select auth.uid()) AND v.assigned_driver_id::text = (storage.foldername(name))[1])
    OR ((storage.foldername(name))[1] = 'driver-photos' AND owner_id = (select auth.uid())::text)
  ));
CREATE POLICY "Driver documents: upload by driver, their owner or admin" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'driver-documents' AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
    OR EXISTS (SELECT 1 FROM public.vehicles v WHERE v.owner_id = (select auth.uid()) AND v.assigned_driver_id::text = (storage.foldername(name))[1])
    OR ((storage.foldername(name))[1] = 'driver-photos' AND (select public.has_role((select auth.uid()), 'driver')))
  ));
CREATE POLICY "Driver documents: delete by their owner or admin" ON storage.objects
FOR DELETE TO authenticated USING (
  bucket_id = 'driver-documents' AND (
    (select public.has_role((select auth.uid()), 'admin'))
    OR EXISTS (SELECT 1 FROM public.vehicles v WHERE v.owner_id = (select auth.uid()) AND v.assigned_driver_id::text = (storage.foldername(name))[1])
    OR ((storage.foldername(name))[1] = 'driver-photos' AND owner_id = (select auth.uid())::text)
  ));

-- ===== Storage: marshal-radio =====
DROP POLICY IF EXISTS "Auth users can read PTT audio" ON storage.objects;
CREATE POLICY "Marshal radio audio: staff or sender can listen" ON storage.objects
FOR SELECT TO authenticated USING (
  bucket_id = 'marshal-radio' AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR (select public.has_role((select auth.uid()), 'admin'))
    OR (select public.has_role((select auth.uid()), 'marshall'))
    OR (select public.has_role((select auth.uid()), 'police'))
  ));

-- ===== association_executives =====
DROP POLICY IF EXISTS "Authenticated users can view executives" ON public.association_executives;
CREATE POLICY "Staff can view executives" ON public.association_executives
FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'owner'))
  OR (select public.has_role((select auth.uid()), 'marshall')) OR (select public.has_role((select auth.uid()), 'police')));

-- ===== emergency_messages =====
DROP POLICY IF EXISTS "Authenticated users can view emergency messages" ON public.emergency_messages;
CREATE POLICY "Signed-in users view active emergency messages" ON public.emergency_messages
FOR SELECT TO authenticated USING (
  status = 'active' OR created_by = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'councillor')));

-- ===== zone_queue =====
DROP POLICY IF EXISTS "Drivers can view queue at any zone" ON public.zone_queue;
CREATE POLICY "Drivers and staff can view zone queues" ON public.zone_queue
FOR SELECT TO authenticated USING (
  driver_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'driver')) OR (select public.has_role((select auth.uid()), 'owner'))
  OR (select public.has_role((select auth.uid()), 'marshall')) OR (select public.has_role((select auth.uid()), 'police'))
  OR (select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "Marshals and admins can manage all queue entries" ON public.zone_queue;
CREATE POLICY "Marshals and admins can manage all queue entries" ON public.zone_queue
FOR ALL TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'marshall')) OR (select public.has_role((select auth.uid()), 'marshal')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'marshall')) OR (select public.has_role((select auth.uid()), 'marshal')));

-- ===== parts / fleet =====
DROP POLICY IF EXISTS "Authenticated users can view suppliers" ON public.parts_suppliers;
DROP POLICY IF EXISTS "Authenticated users can view parts" ON public.parts_inventory;
DROP POLICY IF EXISTS "Authenticated users can view fleet vehicles" ON public.fleet_vehicles;
CREATE POLICY "Police and marshals can view fleet vehicles" ON public.fleet_vehicles
FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'police')) OR (select public.has_role((select auth.uid()), 'marshall')));

-- ===== loading_zones =====
DROP POLICY IF EXISTS "Authenticated users can view loading zones" ON public.loading_zones;
CREATE POLICY "Signed-in users view active loading zones" ON public.loading_zones
FOR SELECT TO authenticated USING (is_active = true);
DROP POLICY IF EXISTS "Admins and marshals can manage loading zones" ON public.loading_zones;
CREATE POLICY "Admins and marshals can manage loading zones" ON public.loading_zones
FOR ALL TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'marshall')) OR (select public.has_role((select auth.uid()), 'marshal')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'marshall')) OR (select public.has_role((select auth.uid()), 'marshal')));

-- ===== notifications / logs: only for yourself =====
DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
CREATE POLICY "Users add their own notifications" ON public.notifications
FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "System can insert processing logs" ON public.data_processing_logs;
CREATE POLICY "Users add their own processing logs" ON public.data_processing_logs
FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
DROP POLICY IF EXISTS "System can insert PII data" ON public.pii_data_records;
CREATE POLICY "Users add their own PII records" ON public.pii_data_records
FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));

-- ===== inactive admins lose access =====
DROP POLICY IF EXISTS "Admins can manage all portal access" ON public.portal_access;
CREATE POLICY "Admins can manage all portal access" ON public.portal_access
FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "Admins can view all phone numbers" ON public.user_phone_numbers;
CREATE POLICY "Admins can view all phone numbers" ON public.user_phone_numbers
FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "Admins can manage all registrations" ON public.user_registrations;
CREATE POLICY "Admins can manage all registrations" ON public.user_registrations
FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

-- ===== admin sessions only via the checked functions =====
DROP POLICY IF EXISTS "System can create admin sessions" ON public.admin_sessions;
DROP POLICY IF EXISTS "admin_sessions_insert_test_20251107" ON public.admin_sessions;

-- ===== no self-approval of registrations =====
CREATE OR REPLACE FUNCTION public.guard_registration_status() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.registration_status NOT IN ('trial','pending','needs_license','pilot_passenger') THEN
      NEW.registration_status := 'pending';
    END IF;
    NEW.approved_by := NULL; NEW.approved_at := NULL;
  ELSE
    NEW.registration_status := OLD.registration_status;
    NEW.approved_by := OLD.approved_by; NEW.approved_at := OLD.approved_at;
    NEW.user_id := OLD.user_id;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_registration_status() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_registration_status ON public.user_registrations;
CREATE TRIGGER trg_guard_registration_status BEFORE INSERT OR UPDATE ON public.user_registrations
FOR EACH ROW EXECUTE FUNCTION public.guard_registration_status();

-- ===== SASSA: new requests always start pending =====
DROP POLICY IF EXISTS "Users can create their own SASSA verification" ON public.sassa_verifications;
DROP POLICY IF EXISTS "Users can create their own SASSA verifications" ON public.sassa_verifications;
DROP POLICY IF EXISTS "Users can update their own SASSA verifications" ON public.sassa_verifications;
CREATE POLICY "Users can create their own pending SASSA verification" ON public.sassa_verifications
FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND status = 'pending' AND verified_at IS NULL);

-- ===== role requests: no forged review details =====
DROP POLICY IF EXISTS "Users can create their own role requests" ON public.role_requests;
CREATE POLICY "Users can create their own role requests" ON public.role_requests
FOR INSERT TO authenticated WITH CHECK (
  user_id = (select auth.uid()) AND status = 'pending'
  AND requested_role = ANY (ARRAY['driver','owner','marshall','councillor'])
  AND reviewed_by IS NULL AND reviewed_at IS NULL AND verification_notes IS NULL);

-- ===== reminders only on your own registrations =====
DROP POLICY IF EXISTS "Users can create their own reminders" ON public.deadline_reminders;
DROP POLICY IF EXISTS "Users can update their own reminders" ON public.deadline_reminders;
CREATE POLICY "Users can create their own reminders" ON public.deadline_reminders
FOR INSERT TO authenticated WITH CHECK (
  user_id = (select auth.uid()) AND (registration_id IS NULL OR EXISTS (
    SELECT 1 FROM public.regulatory_registrations r WHERE r.id = registration_id AND r.user_id = (select auth.uid()))));
CREATE POLICY "Users can update their own reminders" ON public.deadline_reminders
FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (
  user_id = (select auth.uid()) AND (registration_id IS NULL OR EXISTS (
    SELECT 1 FROM public.regulatory_registrations r WHERE r.id = registration_id AND r.user_id = (select auth.uid()))));

-- ===== driver profiles only for drivers =====
DROP POLICY IF EXISTS "Drivers manage own data" ON public.drivers;
CREATE POLICY "Drivers create own profile" ON public.drivers
FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'driver')));
CREATE POLICY "Drivers update own profile" ON public.drivers
FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'driver')));
CREATE POLICY "Drivers delete own profile" ON public.drivers
FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

-- ===== rides: finished rides stay finished, fare fixed after request =====
CREATE OR REPLACE FUNCTION public.guard_ride_changes() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF NEW.price IS DISTINCT FROM OLD.price OR NEW.passenger_id IS DISTINCT FROM OLD.passenger_id THEN
    RAISE EXCEPTION 'The fare and passenger of a ride cannot be changed';
  END IF;
  IF OLD.status IN ('completed','cancelled') AND
     (NEW.status IS DISTINCT FROM OLD.status OR NEW.driver_id IS DISTINCT FROM OLD.driver_id) THEN
    RAISE EXCEPTION 'A finished ride cannot be reopened';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_ride_changes() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_ride_changes ON public.rides;
CREATE TRIGGER trg_guard_ride_changes BEFORE UPDATE ON public.rides
FOR EACH ROW EXECUTE FUNCTION public.guard_ride_changes();

-- ===== clock-ins: system sets the time =====
CREATE OR REPLACE FUNCTION public.stamp_clocking_time() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN NEW.clocked_at := now(); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_stamp_clocking_time ON public.driver_clockings;
CREATE TRIGGER trg_stamp_clocking_time BEFORE INSERT ON public.driver_clockings
FOR EACH ROW EXECUTE FUNCTION public.stamp_clocking_time();

-- ===== Drive-to-Own eligibility: own record only =====
CREATE OR REPLACE FUNCTION public.calculate_drive_to_own_eligibility(_driver_id uuid)
 RETURNS TABLE(qualifies_tier text, reputation_score integer, compliance_score integer, infringements_90d integer, best_score numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_rep integer := 0; v_comp integer := 0; v_infr integer := 0; v_tier text := NULL;
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() <> _driver_id AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;
  SELECT COALESCE(dr.reputation_score, 0), COALESCE(dr.compliance_score, 0) INTO v_rep, v_comp
  FROM public.driver_reputation dr WHERE dr.driver_id = _driver_id LIMIT 1;
  SELECT COUNT(*) INTO v_infr FROM public.road_infringements ri
  JOIN public.drivers d ON d.id = ri.driver_id
  WHERE d.user_id = _driver_id AND ri.status = 'confirmed' AND ri.created_at > now() - interval '90 days';
  SELECT tier INTO v_tier FROM public.drive_to_own_programs
  WHERE is_active = true AND v_rep >= min_reputation_score AND v_comp >= min_compliance_score AND v_infr = 0
  ORDER BY min_reputation_score DESC LIMIT 1;
  RETURN QUERY SELECT v_tier, v_rep, v_comp, v_infr, ((v_rep + v_comp)::numeric / 2) - (v_infr * 5);
END;
$function$;

-- ===== infringements: penalise once =====
ALTER TABLE public.road_infringements ADD COLUMN IF NOT EXISTS reputation_applied_at timestamptz;
UPDATE public.road_infringements SET reputation_applied_at = COALESCE(reviewed_at, updated_at) WHERE status = 'confirmed' AND reputation_applied_at IS NULL;

CREATE OR REPLACE FUNCTION public.mark_infringement_applied() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN NEW.reputation_applied_at := OLD.reputation_applied_at; ELSE NEW.reputation_applied_at := NULL; END IF;
  IF NEW.status = 'confirmed' AND NEW.reputation_applied_at IS NULL THEN
    NEW.reputation_applied_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_mark_infringement_applied ON public.road_infringements;
CREATE TRIGGER trg_mark_infringement_applied BEFORE INSERT OR UPDATE ON public.road_infringements
FOR EACH ROW EXECUTE FUNCTION public.mark_infringement_applied();

CREATE OR REPLACE FUNCTION public.apply_infringement_to_reputation()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  -- Only the first time this infringement is confirmed
  IF NEW.status = 'confirmed' AND NEW.reputation_applied_at IS NOT NULL
     AND (TG_OP = 'INSERT' OR OLD.reputation_applied_at IS NULL) THEN
    IF NEW.driver_id IS NOT NULL THEN
      UPDATE public.driver_reputation
      SET infringements = COALESCE(infringements, 0) + 1,
          compliance_score = GREATEST(0, COALESCE(compliance_score, 100) - NEW.reputation_impact),
          updated_at = now()
      WHERE driver_id = (SELECT user_id FROM public.drivers WHERE id = NEW.driver_id);
      PERFORM public.create_notification(
        (SELECT user_id FROM public.drivers WHERE id = NEW.driver_id),
        'Infringement Recorded',
        'A ' || NEW.severity || ' infringement (' || NEW.infringement_type || ') has been recorded. Demerit points: ' || COALESCE(NEW.demerit_points, 0),
        'warning', NEW.id, 'infringement');
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;