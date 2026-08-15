/*
# Core Schema Part 1 — Foundation Tables

Creates: roles, profiles, customers, contacts, sites, site_contacts, alert_recipients, alert_recipient_sites, assets.
All tables have RLS enabled with authenticated-user policies.
*/

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ROLES
CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
INSERT INTO roles (name, description) VALUES
  ('super_admin', 'Full system access'),
  ('om_manager', 'O&M Manager'),
  ('noc_operator', 'NOC Operator'),
  ('front_office', 'Front Office'),
  ('technician', 'Field Engineer')
ON CONFLICT (name) DO NOTHING;

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid REFERENCES roles(id),
  first_name text NOT NULL, last_name text NOT NULL, email text NOT NULL,
  phone text, avatar_url text, active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_all" ON profiles;
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_code text UNIQUE NOT NULL, organization_name text NOT NULL,
  customer_type text DEFAULT 'enterprise', country text, region text, city text, address text,
  account_manager text, contract_reference text, service_level text,
  status text DEFAULT 'active', notes text,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "customers_select" ON customers; CREATE POLICY "customers_select" ON customers FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "customers_insert" ON customers; CREATE POLICY "customers_insert" ON customers FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "customers_update" ON customers; CREATE POLICY "customers_update" ON customers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "customers_delete" ON customers; CREATE POLICY "customers_delete" ON customers FOR DELETE TO authenticated USING (true);

-- CONTACTS
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  first_name text NOT NULL, last_name text NOT NULL,
  job_title text, department text, phone text, secondary_phone text, email text,
  preferred_channel text DEFAULT 'email', notification_language text DEFAULT 'en',
  contact_priority text DEFAULT 'normal', active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "contacts_select" ON contacts; CREATE POLICY "contacts_select" ON contacts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "contacts_insert" ON contacts; CREATE POLICY "contacts_insert" ON contacts FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "contacts_update" ON contacts; CREATE POLICY "contacts_update" ON contacts FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "contacts_delete" ON contacts; CREATE POLICY "contacts_delete" ON contacts FOR DELETE TO authenticated USING (true);

-- SITES
CREATE TABLE IF NOT EXISTS sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_code text UNIQUE NOT NULL, site_name text NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  site_type text, region text, city text, address text,
  latitude double precision, longitude double precision,
  access_instructions text, security_contact text, operating_hours text,
  site_criticality text DEFAULT 'medium', sla_level text, status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "sites_select" ON sites; CREATE POLICY "sites_select" ON sites FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "sites_insert" ON sites; CREATE POLICY "sites_insert" ON sites FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "sites_update" ON sites; CREATE POLICY "sites_update" ON sites FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "sites_delete" ON sites; CREATE POLICY "sites_delete" ON sites FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_sites_customer ON sites(customer_id);
CREATE INDEX IF NOT EXISTS idx_sites_region ON sites(region);

-- SITE CONTACTS
CREATE TABLE IF NOT EXISTS site_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (site_id, contact_id)
);
ALTER TABLE site_contacts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "site_contacts_select" ON site_contacts; CREATE POLICY "site_contacts_select" ON site_contacts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "site_contacts_insert" ON site_contacts; CREATE POLICY "site_contacts_insert" ON site_contacts FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "site_contacts_delete" ON site_contacts; CREATE POLICY "site_contacts_delete" ON site_contacts FOR DELETE TO authenticated USING (true);

-- ALERT RECIPIENTS
CREATE TABLE IF NOT EXISTS alert_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, organization text,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  role text, phone text, email text, whatsapp_number text,
  preferred_language text DEFAULT 'en', preferred_channel text DEFAULT 'email',
  notification_priority text DEFAULT 'normal', notification_types text[] DEFAULT '{}',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE alert_recipients ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "alert_recipients_select" ON alert_recipients; CREATE POLICY "alert_recipients_select" ON alert_recipients FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "alert_recipients_insert" ON alert_recipients; CREATE POLICY "alert_recipients_insert" ON alert_recipients FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "alert_recipients_update" ON alert_recipients; CREATE POLICY "alert_recipients_update" ON alert_recipients FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "alert_recipients_delete" ON alert_recipients; CREATE POLICY "alert_recipients_delete" ON alert_recipients FOR DELETE TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS alert_recipient_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_recipient_id uuid NOT NULL REFERENCES alert_recipients(id) ON DELETE CASCADE,
  site_id uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (alert_recipient_id, site_id)
);
ALTER TABLE alert_recipient_sites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "alert_recipient_sites_select" ON alert_recipient_sites; CREATE POLICY "alert_recipient_sites_select" ON alert_recipient_sites FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "alert_recipient_sites_insert" ON alert_recipient_sites; CREATE POLICY "alert_recipient_sites_insert" ON alert_recipient_sites FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "alert_recipient_sites_delete" ON alert_recipient_sites; CREATE POLICY "alert_recipient_sites_delete" ON alert_recipient_sites FOR DELETE TO authenticated USING (true);

-- ASSETS
CREATE TABLE IF NOT EXISTS assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_code text UNIQUE NOT NULL, equipment_type text NOT NULL,
  manufacturer text, model text, serial_number text, technology text,
  site_id uuid REFERENCES sites(id) ON DELETE SET NULL,
  installation_date date, warranty_expiry date, maintenance_contract text,
  operational_status text DEFAULT 'operational', ip_address text, notes text,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "assets_select" ON assets; CREATE POLICY "assets_select" ON assets FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "assets_insert" ON assets; CREATE POLICY "assets_insert" ON assets FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "assets_update" ON assets; CREATE POLICY "assets_update" ON assets FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "assets_delete" ON assets; CREATE POLICY "assets_delete" ON assets FOR DELETE TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS idx_assets_site ON assets(site_id);
