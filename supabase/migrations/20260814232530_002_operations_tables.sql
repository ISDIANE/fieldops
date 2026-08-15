/*
# Core Schema Part 2 — Operations Tables

Creates: technicians, teams, team_members, vehicles, sla_policies, work_orders, work_order_status_history,
work_order_assignments, work_order_comments, work_order_activities.
All tables have RLS enabled with authenticated-user policies.
*/

-- TECHNICIANS
CREATE TABLE IF NOT EXISTS technicians (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  employee_code text UNIQUE, specialization text,
  skills text[] DEFAULT '{}', certification_level text,
  current_status text DEFAULT 'available',
  current_latitude double precision, current_longitude double precision,
  last_gps_update timestamptz,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE technicians ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "technicians_select" ON technicians; CREATE POLICY "technicians_select" ON technicians FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "technicians_insert" ON technicians; CREATE POLICY "technicians_insert" ON technicians FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "technicians_update" ON technicians; CREATE POLICY "technicians_update" ON technicians FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "technicians_delete" ON technicians; CREATE POLICY "technicians_delete" ON technicians FOR DELETE TO authenticated USING (true);

-- TEAMS
CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_name text NOT NULL, region text,
  supervisor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "teams_select" ON teams; CREATE POLICY "teams_select" ON teams FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "teams_insert" ON teams; CREATE POLICY "teams_insert" ON teams FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "teams_update" ON teams; CREATE POLICY "teams_update" ON teams FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "teams_delete" ON teams; CREATE POLICY "teams_delete" ON teams FOR DELETE TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  technician_id uuid NOT NULL REFERENCES technicians(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (team_id, technician_id)
);
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "team_members_select" ON team_members; CREATE POLICY "team_members_select" ON team_members FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "team_members_insert" ON team_members; CREATE POLICY "team_members_insert" ON team_members FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "team_members_delete" ON team_members; CREATE POLICY "team_members_delete" ON team_members FOR DELETE TO authenticated USING (true);

-- VEHICLES
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_code text UNIQUE NOT NULL, plate_number text, vehicle_type text,
  team_id uuid REFERENCES teams(id) ON DELETE SET NULL,
  assigned_technician_id uuid REFERENCES technicians(id) ON DELETE SET NULL,
  status text DEFAULT 'available',
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "vehicles_select" ON vehicles; CREATE POLICY "vehicles_select" ON vehicles FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "vehicles_insert" ON vehicles; CREATE POLICY "vehicles_insert" ON vehicles FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "vehicles_update" ON vehicles; CREATE POLICY "vehicles_update" ON vehicles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "vehicles_delete" ON vehicles; CREATE POLICY "vehicles_delete" ON vehicles FOR DELETE TO authenticated USING (true);

-- SLA POLICIES
CREATE TABLE IF NOT EXISTS sla_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, priority text NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  work_type text,
  response_time_minutes int NOT NULL, arrival_time_minutes int NOT NULL, resolution_time_minutes int NOT NULL,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE sla_policies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "sla_policies_select" ON sla_policies; CREATE POLICY "sla_policies_select" ON sla_policies FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "sla_policies_insert" ON sla_policies; CREATE POLICY "sla_policies_insert" ON sla_policies FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "sla_policies_update" ON sla_policies; CREATE POLICY "sla_policies_update" ON sla_policies FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "sla_policies_delete" ON sla_policies; CREATE POLICY "sla_policies_delete" ON sla_policies FOR DELETE TO authenticated USING (true);

-- WORK ORDERS
CREATE TABLE IF NOT EXISTS work_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wo_number text UNIQUE NOT NULL, incident_number text, alarm_id text,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  site_id uuid REFERENCES sites(id) ON DELETE SET NULL,
  asset_id uuid REFERENCES assets(id) ON DELETE SET NULL,
  work_type text NOT NULL, category text, subcategory text,
  priority text NOT NULL DEFAULT 'P3', severity text DEFAULT 'minor',
  problem_description text, alarm_description text,
  first_occurrence timestamptz, last_occurrence timestamptz,
  impact text, affected_services_count int,
  suspected_cause text, initial_diagnosis text,
  sla_policy_id uuid REFERENCES sla_policies(id) ON DELETE SET NULL,
  sla_deadline timestamptz, response_deadline timestamptz, arrival_deadline timestamptz,
  status text NOT NULL DEFAULT 'NEW',
  team_id uuid REFERENCES teams(id) ON DELETE SET NULL,
  supervisor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  assigned_technician_id uuid REFERENCES technicians(id) ON DELETE SET NULL,
  secondary_technician_id uuid REFERENCES technicians(id) ON DELETE SET NULL,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL,
  required_skills text[] DEFAULT '{}',
  planned_start timestamptz, planned_end timestamptz,
  actual_start timestamptz, actual_completion timestamptz,
  acknowledged_at timestamptz, travel_start_at timestamptz, arrived_at timestamptz,
  work_in_progress_at timestamptz, testing_at timestamptz,
  completed_at timestamptz, validated_at timestamptz, closed_at timestamptz,
  response_time_minutes int, travel_time_minutes int, repair_time_minutes int, resolution_time_minutes int,
  sla_status text DEFAULT 'normal',
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "work_orders_select" ON work_orders; CREATE POLICY "work_orders_select" ON work_orders FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "work_orders_insert" ON work_orders; CREATE POLICY "work_orders_insert" ON work_orders FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "work_orders_update" ON work_orders; CREATE POLICY "work_orders_update" ON work_orders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "work_orders_delete" ON work_orders; CREATE POLICY "work_orders_delete" ON work_orders FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_wo_status ON work_orders(status);
CREATE INDEX IF NOT EXISTS idx_wo_priority ON work_orders(priority);
CREATE INDEX IF NOT EXISTS idx_wo_customer ON work_orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_wo_site ON work_orders(site_id);
CREATE INDEX IF NOT EXISTS idx_wo_technician ON work_orders(assigned_technician_id);
CREATE INDEX IF NOT EXISTS idx_wo_sla_status ON work_orders(sla_status);
CREATE INDEX IF NOT EXISTS idx_wo_created ON work_orders(created_at);

-- WORK ORDER STATUS HISTORY
CREATE TABLE IF NOT EXISTS work_order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  previous_status text, new_status text NOT NULL,
  changed_by uuid REFERENCES profiles(id),
  comment text, latitude double precision, longitude double precision,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE work_order_status_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_history_select" ON work_order_status_history; CREATE POLICY "wo_history_select" ON work_order_status_history FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_history_insert" ON work_order_status_history; CREATE POLICY "wo_history_insert" ON work_order_status_history FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_history_update" ON work_order_status_history; CREATE POLICY "wo_history_update" ON work_order_status_history FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_woh_work_order ON work_order_status_history(work_order_id);

-- WORK ORDER ASSIGNMENTS
CREATE TABLE IF NOT EXISTS work_order_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  technician_id uuid REFERENCES technicians(id) ON DELETE SET NULL,
  supervisor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  role text, assigned_by uuid REFERENCES profiles(id),
  assigned_at timestamptz DEFAULT now(), removed_at timestamptz, active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE work_order_assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_assignments_select" ON work_order_assignments; CREATE POLICY "wo_assignments_select" ON work_order_assignments FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_assignments_insert" ON work_order_assignments; CREATE POLICY "wo_assignments_insert" ON work_order_assignments FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_assignments_update" ON work_order_assignments; CREATE POLICY "wo_assignments_update" ON work_order_assignments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wo_assignments_delete" ON work_order_assignments; CREATE POLICY "wo_assignments_delete" ON work_order_assignments FOR DELETE TO authenticated USING (true);

-- WORK ORDER COMMENTS
CREATE TABLE IF NOT EXISTS work_order_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  author_id uuid REFERENCES profiles(id),
  comment text NOT NULL, is_internal boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE work_order_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_comments_select" ON work_order_comments; CREATE POLICY "wo_comments_select" ON work_order_comments FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_comments_insert" ON work_order_comments; CREATE POLICY "wo_comments_insert" ON work_order_comments FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_comments_update" ON work_order_comments; CREATE POLICY "wo_comments_update" ON work_order_comments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wo_comments_delete" ON work_order_comments; CREATE POLICY "wo_comments_delete" ON work_order_comments FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_woc_work_order ON work_order_comments(work_order_id);

-- WORK ORDER ACTIVITIES
CREATE TABLE IF NOT EXISTS work_order_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  technician_id uuid REFERENCES technicians(id) ON DELETE SET NULL,
  activity_type text NOT NULL, description text, work_performed text,
  configuration_changes text, equipment_replaced text,
  reset_performed boolean DEFAULT false, parameter_changes text,
  cleaning_performed boolean DEFAULT false, cabling_work text, software_firmware_work text,
  measurements text, test_results text,
  latitude double precision, longitude double precision,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE work_order_activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wo_activities_select" ON work_order_activities; CREATE POLICY "wo_activities_select" ON work_order_activities FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wo_activities_insert" ON work_order_activities; CREATE POLICY "wo_activities_insert" ON work_order_activities FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wo_activities_update" ON work_order_activities; CREATE POLICY "wo_activities_update" ON work_order_activities FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wo_activities_delete" ON work_order_activities; CREATE POLICY "wo_activities_delete" ON work_order_activities FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_woa_work_order ON work_order_activities(work_order_id);
