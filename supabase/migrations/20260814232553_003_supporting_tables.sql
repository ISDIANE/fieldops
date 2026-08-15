/*
# Core Schema Part 3 — Checklists, Parts, Attachments, RCA, Signatures, Notifications, GPS, Audit

Creates: checklists, checklist_items, work_order_checklists, work_order_checklist_results,
parts, work_order_parts, attachments, root_causes, work_order_root_causes, customer_signatures,
notifications, notification_templates, notification_preferences, gps_tracking, audit_logs.
All tables have RLS enabled.
*/

-- CHECKLISTS
CREATE TABLE IF NOT EXISTS checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, work_type text, description text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "checklists_select" ON checklists; CREATE POLICY "checklists_select" ON checklists FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "checklists_insert" ON checklists; CREATE POLICY "checklists_insert" ON checklists FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "checklists_update" ON checklists; CREATE POLICY "checklists_update" ON checklists FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "checklists_delete" ON checklists; CREATE POLICY "checklists_delete" ON checklists FOR DELETE TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id uuid NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  label text NOT NULL, description text, required boolean DEFAULT true, sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "checklist_items_select" ON checklist_items; CREATE POLICY "checklist_items_select" ON checklist_items FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "checklist_items_insert" ON checklist_items; CREATE POLICY "checklist_items_insert" ON checklist_items FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "checklist_items_update" ON checklist_items; CREATE POLICY "checklist_items_update" ON checklist_items FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "checklist_items_delete" ON checklist_items; CREATE POLICY "checklist_items_delete" ON checklist_items FOR DELETE TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS work_order_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  checklist_id uuid NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (work_order_id, checklist_id)
);
ALTER TABLE work_order_checklists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_checklists_select" ON work_order_checklists; CREATE POLICY "wo_checklists_select" ON work_order_checklists FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_checklists_insert" ON work_order_checklists; CREATE POLICY "wo_checklists_insert" ON work_order_checklists FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_checklists_delete" ON work_order_checklists; CREATE POLICY "wo_checklists_delete" ON work_order_checklists FOR DELETE TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS work_order_checklist_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_checklist_id uuid NOT NULL REFERENCES work_order_checklists(id) ON DELETE CASCADE,
  checklist_item_id uuid NOT NULL REFERENCES checklist_items(id) ON DELETE CASCADE,
  checked boolean DEFAULT false, checked_by uuid REFERENCES profiles(id),
  checked_at timestamptz, notes text,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now(),
  UNIQUE (work_order_checklist_id, checklist_item_id)
);
ALTER TABLE work_order_checklist_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_checklist_results_select" ON work_order_checklist_results; CREATE POLICY "wo_checklist_results_select" ON work_order_checklist_results FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_checklist_results_insert" ON work_order_checklist_results; CREATE POLICY "wo_checklist_results_insert" ON work_order_checklist_results FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_checklist_results_update" ON work_order_checklist_results; CREATE POLICY "wo_checklist_results_update" ON work_order_checklist_results FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wo_checklist_results_delete" ON work_order_checklist_results; CREATE POLICY "wo_checklist_results_delete" ON work_order_checklist_results FOR DELETE TO authenticated USING (true);

-- PARTS
CREATE TABLE IF NOT EXISTS parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  part_number text NOT NULL, description text, warehouse text, stock_quantity int DEFAULT 0,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "parts_select" ON parts; CREATE POLICY "parts_select" ON parts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "parts_insert" ON parts; CREATE POLICY "parts_insert" ON parts FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "parts_update" ON parts; CREATE POLICY "parts_update" ON parts FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "parts_delete" ON parts; CREATE POLICY "parts_delete" ON parts FOR DELETE TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS work_order_parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  part_id uuid REFERENCES parts(id) ON DELETE SET NULL,
  part_number text, description text, quantity int NOT NULL DEFAULT 1,
  serial_number text, condition text, source text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE work_order_parts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_parts_select" ON work_order_parts; CREATE POLICY "wo_parts_select" ON work_order_parts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_parts_insert" ON work_order_parts; CREATE POLICY "wo_parts_insert" ON work_order_parts FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_parts_update" ON work_order_parts; CREATE POLICY "wo_parts_update" ON work_order_parts FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wo_parts_delete" ON work_order_parts; CREATE POLICY "wo_parts_delete" ON work_order_parts FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_wop_work_order ON work_order_parts(work_order_id);

-- ATTACHMENTS
CREATE TABLE IF NOT EXISTS attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid REFERENCES work_orders(id) ON DELETE CASCADE,
  uploaded_by uuid REFERENCES profiles(id),
  file_name text NOT NULL, file_path text NOT NULL, file_type text, file_size bigint,
  attachment_type text DEFAULT 'photo', latitude double precision, longitude double precision,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "attachments_select" ON attachments; CREATE POLICY "attachments_select" ON attachments FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "attachments_insert" ON attachments; CREATE POLICY "attachments_insert" ON attachments FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "attachments_update" ON attachments; CREATE POLICY "attachments_update" ON attachments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "attachments_delete" ON attachments; CREATE POLICY "attachments_delete" ON attachments FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_attachments_wo ON attachments(work_order_id);

-- ROOT CAUSES
CREATE TABLE IF NOT EXISTS root_causes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL, description text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE root_causes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "root_causes_select" ON root_causes; CREATE POLICY "root_causes_select" ON root_causes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "root_causes_insert" ON root_causes; CREATE POLICY "root_causes_insert" ON root_causes FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "root_causes_update" ON root_causes; CREATE POLICY "root_causes_update" ON root_causes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "root_causes_delete" ON root_causes; CREATE POLICY "root_causes_delete" ON root_causes FOR DELETE TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS work_order_root_causes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  root_cause_category text NOT NULL, root_cause text,
  contributing_factor text, corrective_action text, preventive_action text, rca_description text,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE work_order_root_causes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_root_causes_select" ON work_order_root_causes; CREATE POLICY "wo_root_causes_select" ON work_order_root_causes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_root_causes_insert" ON work_order_root_causes; CREATE POLICY "wo_root_causes_insert" ON work_order_root_causes FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_root_causes_update" ON work_order_root_causes; CREATE POLICY "wo_root_causes_update" ON work_order_root_causes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wo_root_causes_delete" ON work_order_root_causes; CREATE POLICY "wo_root_causes_delete" ON work_order_root_causes FOR DELETE TO authenticated USING (true);

-- CUSTOMER SIGNATURES
CREATE TABLE IF NOT EXISTS customer_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  representative_name text NOT NULL, company text, position text, phone text,
  comment text, accepted boolean NOT NULL, rejection_reason text,
  signature_data text, signed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE customer_signatures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "signatures_select" ON customer_signatures; CREATE POLICY "signatures_select" ON customer_signatures FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "signatures_insert" ON customer_signatures; CREATE POLICY "signatures_insert" ON customer_signatures FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "signatures_update" ON customer_signatures; CREATE POLICY "signatures_update" ON customer_signatures FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "signatures_delete" ON customer_signatures; CREATE POLICY "signatures_delete" ON customer_signatures FOR DELETE TO authenticated USING (true);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL, message text, notification_type text NOT NULL,
  related_work_order_id uuid REFERENCES work_orders(id) ON DELETE CASCADE,
  channel text DEFAULT 'in_app', read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "notifications_select" ON notifications; CREATE POLICY "notifications_select" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "notifications_insert" ON notifications; CREATE POLICY "notifications_insert" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "notifications_update" ON notifications; CREATE POLICY "notifications_update" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "notifications_delete" ON notifications; CREATE POLICY "notifications_delete" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- NOTIFICATION TEMPLATES
CREATE TABLE IF NOT EXISTS notification_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, event_type text NOT NULL, channel text NOT NULL,
  subject text, body text NOT NULL, active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "notif_templates_select" ON notification_templates; CREATE POLICY "notif_templates_select" ON notification_templates FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "notif_templates_insert" ON notification_templates; CREATE POLICY "notif_templates_insert" ON notification_templates FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "notif_templates_update" ON notification_templates; CREATE POLICY "notif_templates_update" ON notification_templates FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "notif_templates_delete" ON notification_templates; CREATE POLICY "notif_templates_delete" ON notification_templates FOR DELETE TO authenticated USING (true);

-- NOTIFICATION PREFERENCES
CREATE TABLE IF NOT EXISTS notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  notification_type text NOT NULL,
  in_app boolean DEFAULT true, email boolean DEFAULT false, sms boolean DEFAULT false, whatsapp boolean DEFAULT false,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id, notification_type)
);
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "notif_prefs_select" ON notification_preferences; CREATE POLICY "notif_prefs_select" ON notification_preferences FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "notif_prefs_insert" ON notification_preferences; CREATE POLICY "notif_prefs_insert" ON notification_preferences FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "notif_prefs_update" ON notification_preferences; CREATE POLICY "notif_prefs_update" ON notification_preferences FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "notif_prefs_delete" ON notification_preferences; CREATE POLICY "notif_prefs_delete" ON notification_preferences FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- GPS TRACKING
CREATE TABLE IF NOT EXISTS gps_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  technician_id uuid NOT NULL REFERENCES technicians(id) ON DELETE CASCADE,
  work_order_id uuid REFERENCES work_orders(id) ON DELETE SET NULL,
  latitude double precision NOT NULL, longitude double precision NOT NULL,
  speed double precision, heading double precision,
  recorded_at timestamptz DEFAULT now()
);
ALTER TABLE gps_tracking ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "gps_select" ON gps_tracking; CREATE POLICY "gps_select" ON gps_tracking FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "gps_insert" ON gps_tracking; CREATE POLICY "gps_insert" ON gps_tracking FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "gps_delete" ON gps_tracking; CREATE POLICY "gps_delete" ON gps_tracking FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_gps_technician ON gps_tracking(technician_id);
CREATE INDEX IF NOT EXISTS idx_gps_recorded ON gps_tracking(recorded_at);

-- AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text NOT NULL, object_type text, object_id uuid,
  previous_value text, new_value text, ip_address text, user_agent text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "audit_logs_select" ON audit_logs; CREATE POLICY "audit_logs_select" ON audit_logs FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "audit_logs_insert" ON audit_logs; CREATE POLICY "audit_logs_insert" ON audit_logs FOR INSERT TO authenticated WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_object ON audit_logs(object_type, object_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

-- UPDATED_AT TRIGGER
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ language 'plpgsql';

DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN (
    'profiles', 'customers', 'contacts', 'alert_recipients', 'sites', 'assets',
    'technicians', 'teams', 'vehicles', 'sla_policies', 'work_orders',
    'work_order_comments', 'checklists', 'parts', 'notification_templates',
    'notification_preferences', 'work_order_checklist_results'
  ) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON %I', t);
    EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t);
  END LOOP;
END $$;
