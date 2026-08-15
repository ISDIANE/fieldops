/*
# Seed Demo Data — Telecom O&M Platform

Populates the database with realistic demo data:
- 4 SLA policies (P1-P4)
- 5 customers (telecom operators)
- 20 sites with GPS coordinates
- 30 assets (radio, transport, power equipment)
- 3 teams
- 50 work orders with varied statuses and priorities
- Notification templates, root cause categories
*/

-- SLA Policies
INSERT INTO sla_policies (name, priority, response_time_minutes, arrival_time_minutes, resolution_time_minutes) VALUES
  ('P1 Critical SLA', 'P1', 15, 60, 120),
  ('P2 High SLA', 'P2', 30, 120, 240),
  ('P3 Medium SLA', 'P3', 120, 240, 480),
  ('P4 Low SLA', 'P4', 240, 480, 1440)
ON CONFLICT DO NOTHING;

-- Customers
INSERT INTO customers (customer_code, organization_name, customer_type, country, region, city, account_manager, contract_reference, service_level, status) VALUES
  ('CUST-001', 'Gulf Telecom', 'enterprise', 'UAE', 'Dubai', 'Dubai', 'Ahmed Al-Rashid', 'GULF-2024-001', 'Premium', 'active'),
  ('CUST-002', 'Desert Mobile', 'enterprise', 'UAE', 'Abu Dhabi', 'Abu Dhabi', 'Salem Al-Mansouri', 'DSRT-2024-014', 'Standard', 'active'),
  ('CUST-003', 'Coastal Networks', 'enterprise', 'UAE', 'Sharjah', 'Sharjah', 'Khalid Al-Hashimi', 'CSTL-2023-088', 'Premium', 'active'),
  ('CUST-004', 'Emirates Fiber', 'enterprise', 'UAE', 'Dubai', 'Dubai', 'Omar Al-Falasi', 'EMFB-2024-022', 'Standard', 'active'),
  ('CUST-005', 'Northern Telecom', 'enterprise', 'UAE', 'Ras Al Khaimah', 'RAK', 'Yousef Al-Naqbi', 'NRTH-2024-007', 'Basic', 'active')
ON CONFLICT (customer_code) DO NOTHING;

-- Sites (20 sites with GPS coords around UAE)
INSERT INTO sites (site_code, site_name, customer_id, site_type, region, city, address, latitude, longitude, access_instructions, security_contact, operating_hours, site_criticality, sla_level, status) VALUES
  ('SITE-001', 'Burj Tower BTS', (SELECT id FROM customers WHERE customer_code='CUST-001'), 'base_station', 'Dubai', 'Dubai', 'Sheikh Zayed Rd', 25.1972, 55.2744, 'Access via main lobby, security badge required', '+971-50-123-4567', '24/7', 'critical', 'Premium', 'active'),
  ('SITE-002', 'Marina Hub', (SELECT id FROM customers WHERE customer_code='CUST-001'), 'base_station', 'Dubai', 'Dubai', 'Dubai Marina', 25.0805, 55.1403, 'Rooftop access via service elevator', '+971-50-234-5678', '24/7', 'high', 'Premium', 'active'),
  ('SITE-003', 'Deira Exchange', (SELECT id FROM customers WHERE customer_code='CUST-001'), 'transmission', 'Dubai', 'Dubai', 'Deira', 25.2732, 55.3343, 'Ground floor telecom room', '+971-50-345-6789', '24/7', 'critical', 'Premium', 'active'),
  ('SITE-004', 'Jebel Ali Port Station', (SELECT id FROM customers WHERE customer_code='CUST-001'), 'base_station', 'Dubai', 'Jebel Ali', 'Jebel Ali Port', 25.0125, 55.0658, 'Port security clearance required', '+971-50-456-7890', '24/7', 'high', 'Premium', 'active'),
  ('SITE-005', 'Business Bay Tower', (SELECT id FROM customers WHERE customer_code='CUST-001'), 'base_station', 'Dubai', 'Dubai', 'Business Bay', 25.1900, 55.2600, 'Building management access card', '+971-50-567-8901', '06:00-22:00', 'medium', 'Premium', 'active'),
  ('SITE-006', 'AD Corniche Site', (SELECT id FROM customers WHERE customer_code='CUST-002'), 'base_station', 'Abu Dhabi', 'Abu Dhabi', 'Corniche Rd', 24.4129, 54.4812, 'Rooftop antenna installation', '+971-50-678-9012', '24/7', 'high', 'Standard', 'active'),
  ('SITE-007', 'Khalifa City Hub', (SELECT id FROM customers WHERE customer_code='CUST-002'), 'transmission', 'Abu Dhabi', 'Khalifa City', 'Khalifa City A', 24.4700, 54.6200, 'Fiber cabinet at site entrance', '+971-50-789-0123', '24/7', 'critical', 'Standard', 'active'),
  ('SITE-008', 'Yas Island Station', (SELECT id FROM customers WHERE customer_code='CUST-002'), 'base_station', 'Abu Dhabi', 'Yas Island', 'Yas Island', 24.5466, 54.6028, 'Theme park area, restricted access', '+971-50-890-1234', '24/7', 'medium', 'Standard', 'active'),
  ('SITE-009', 'Al Ain Mountain Relay', (SELECT id FROM customers WHERE customer_code='CUST-002'), 'transmission', 'Al Ain', 'Al Ain', 'Jebel Hafeet', 24.0850, 55.7400, '4WD vehicle required, mountain road', '+971-50-901-2345', 'Daylight only', 'high', 'Standard', 'active'),
  ('SITE-010', 'Mussafah Industrial', (SELECT id FROM customers WHERE customer_code='CUST-002'), 'base_station', 'Abu Dhabi', 'Mussafah', 'Mussafah M10', 24.3700, 54.4800, 'Industrial zone, factory gate access', '+971-50-012-3456', '24/7', 'medium', 'Standard', 'active'),
  ('SITE-011', 'Sharjah University BTS', (SELECT id FROM customers WHERE customer_code='CUST-003'), 'base_station', 'Sharjah', 'Sharjah', 'University City', 25.7100, 55.4700, 'Campus security approval needed', '+971-50-111-2222', '07:00-23:00', 'medium', 'Premium', 'active'),
  ('SITE-012', 'Sharjah Port Hub', (SELECT id FROM customers WHERE customer_code='CUST-003'), 'transmission', 'Sharjah', 'Sharjah', 'Hamriyah Port', 25.4700, 55.5000, 'Port authority pass required', '+971-50-222-3333', '24/7', 'high', 'Premium', 'active'),
  ('SITE-013', 'Al Khan Coastal', (SELECT id FROM customers WHERE customer_code='CUST-003'), 'base_station', 'Sharjah', 'Sharjah', 'Al Khan', 25.2930, 55.3620, 'Beachfront tower, salt environment', '+971-50-333-4444', '24/7', 'low', 'Premium', 'active'),
  ('SITE-014', 'Muweilah Junction', (SELECT id FROM customers WHERE customer_code='CUST-003'), 'base_station', 'Sharjah', 'Sharjah', 'Muweilah', 25.2900, 55.4200, 'Highway junction, roadside cabinet', '+971-50-444-5555', '24/7', 'medium', 'Premium', 'active'),
  ('SITE-015', 'Dubai Silicon Oasis', (SELECT id FROM customers WHERE customer_code='CUST-004'), 'base_station', 'Dubai', 'Dubai', 'Silicon Oasis', 25.1300, 55.3800, 'Technology park, smart building', '+971-50-555-6666', '24/7', 'medium', 'Standard', 'active'),
  ('SITE-016', 'Fiber Ring North', (SELECT id FROM customers WHERE customer_code='CUST-004'), 'transmission', 'Dubai', 'Dubai', 'Mirdif', 25.2200, 55.4400, 'Underground fiber vault', '+971-50-666-7777', '24/7', 'critical', 'Standard', 'active'),
  ('SITE-017', 'RAK Coastal Station', (SELECT id FROM customers WHERE customer_code='CUST-005'), 'base_station', 'Ras Al Khaimah', 'RAK', 'RAK Corniche', 25.7850, 55.9400, 'Coastal tower, humid environment', '+971-50-777-8888', '24/7', 'low', 'Basic', 'active'),
  ('SITE-018', 'RAK Mountain Relay', (SELECT id FROM customers WHERE customer_code='CUST-005'), 'transmission', 'Ras Al Khaimah', 'RAK', 'Wadi Ghalilah', 25.9000, 56.0500, 'Mountain access, helicopter recommended', '+971-50-888-9999', 'Daylight only', 'medium', 'Basic', 'active'),
  ('SITE-019', 'Fujairah Border Site', (SELECT id FROM customers WHERE customer_code='CUST-005'), 'base_station', 'Fujairah', 'Fujairah', 'Fujairah Border', 25.4100, 56.2500, 'Border zone, military clearance', '+971-50-999-0000', '24/7', 'medium', 'Basic', 'active'),
  ('SITE-020', 'Dibba Northern Hub', (SELECT id FROM customers WHERE customer_code='CUST-005'), 'base_station', 'Fujairah', 'Dibba', 'Dibba Al-Fujairah', 25.5800, 56.2700, 'Remote area, limited road access', '+971-50-000-1111', '24/7', 'low', 'Basic', 'active')
ON CONFLICT (site_code) DO NOTHING;

-- Assets (30 assets)
INSERT INTO assets (asset_code, equipment_type, manufacturer, model, serial_number, technology, site_id, installation_date, operational_status, ip_address, notes) VALUES
  ('AST-001', 'Radio Unit', 'Ericsson', 'RRU 4490', 'ERIC-RU-001', '4G/5G', (SELECT id FROM sites WHERE site_code='SITE-001'), '2023-03-15', 'operational', '10.0.1.10', 'Main sector radio unit'),
  ('AST-002', 'Baseband Unit', 'Ericsson', 'BBU 6630', 'ERIC-BB-001', '5G', (SELECT id FROM sites WHERE site_code='SITE-001'), '2023-03-15', 'operational', '10.0.1.11', 'Baseband processing unit'),
  ('AST-003', 'Microwave Link', 'Ericsson', 'MINI-LINK 6352', 'ERIC-MW-001', 'Microwave', (SELECT id FROM sites WHERE site_code='SITE-001'), '2023-03-15', 'operational', '10.0.1.12', 'Backhaul microwave link'),
  ('AST-004', 'Transmission Router', 'Cisco', 'ASR 9001', 'CISCO-TR-001', 'IP/MPLS', (SELECT id FROM sites WHERE site_code='SITE-003'), '2022-11-20', 'operational', '10.0.2.1', 'Core transmission router'),
  ('AST-005', 'Power System', 'Huawei', 'PS48300', 'HW-PS-001', 'DC Power', (SELECT id FROM sites WHERE site_code='SITE-001'), '2023-03-15', 'operational', null, '48V DC power system'),
  ('AST-006', 'Battery System', 'Huawei', 'Battery 100Ah', 'HW-BT-001', 'Backup', (SELECT id FROM sites WHERE site_code='SITE-001'), '2023-03-15', 'operational', null, 'VRLA battery bank'),
  ('AST-007', 'Rectifier', 'Huawei', 'R4850G2', 'HW-RC-001', 'Power', (SELECT id FROM sites WHERE site_code='SITE-001'), '2023-03-15', 'operational', null, '50A rectifier module'),
  ('AST-008', 'Antenna', 'Kathrein', '84221500', 'KTH-AN-001', 'Dual-band', (SELECT id FROM sites WHERE site_code='SITE-001'), '2023-03-15', 'operational', null, 'Dual-polarized antenna'),
  ('AST-009', 'Fiber Link', 'Corning', 'SMF-28e', 'CIG-FL-001', 'Fiber', (SELECT id FROM sites WHERE site_code='SITE-003'), '2022-11-20', 'operational', null, 'Single-mode fiber backbone'),
  ('AST-010', 'Radio Unit', 'Ericsson', 'RRU 4490', 'ERIC-RU-002', '4G/5G', (SELECT id FROM sites WHERE site_code='SITE-002'), '2023-06-10', 'operational', '10.0.3.10', 'Marina sector radio'),
  ('AST-011', 'Baseband Unit', 'Ericsson', 'BBU 6630', 'ERIC-BB-002', '5G', (SELECT id FROM sites WHERE site_code='SITE-002'), '2023-06-10', 'operational', '10.0.3.11', 'Marina baseband'),
  ('AST-012', 'Microwave Link', 'Ericsson', 'MINI-LINK 6352', 'ERIC-MW-002', 'Microwave', (SELECT id FROM sites WHERE site_code='SITE-002'), '2023-06-10', 'faulty', '10.0.3.12', 'Intermittent backhaul issues'),
  ('AST-013', 'Power System', 'Eltek', 'Flatpack2', 'ELT-PS-001', 'DC Power', (SELECT id FROM sites WHERE site_code='SITE-002'), '2023-06-10', 'operational', null, '48V DC power'),
  ('AST-014', 'Radio Unit', 'Huawei', 'RRU5258', 'HW-RU-001', '4G', (SELECT id FROM sites WHERE site_code='SITE-006'), '2023-01-20', 'operational', '10.0.4.10', 'AD Corniche radio'),
  ('AST-015', 'Baseband Unit', 'Huawei', 'BBU3900', 'HW-BB-001', '4G', (SELECT id FROM sites WHERE site_code='SITE-006'), '2023-01-20', 'operational', '10.0.4.11', 'AD baseband unit'),
  ('AST-016', 'Transmission Router', 'Juniper', 'MX204', 'JNP-TR-001', 'IP/MPLS', (SELECT id FROM sites WHERE site_code='SITE-007'), '2022-08-15', 'operational', '10.0.5.1', 'Khalifa City router'),
  ('AST-017', 'Battery System', 'Narada', 'NP100-12', 'NRD-BT-001', 'Backup', (SELECT id FROM sites WHERE site_code='SITE-006'), '2023-01-20', 'maintenance', null, 'Battery replacement scheduled'),
  ('AST-018', 'Radio Unit', 'Ericsson', 'RRU 4490', 'ERIC-RU-003', '4G/5G', (SELECT id FROM sites WHERE site_code='SITE-011'), '2023-04-05', 'operational', '10.0.6.10', 'Sharjah University radio'),
  ('AST-019', 'Antenna', 'Amphenol', 'D845P15DW', 'AMP-AN-001', 'Tri-band', (SELECT id FROM sites WHERE site_code='SITE-011'), '2023-04-05', 'operational', null, 'Tri-band antenna'),
  ('AST-020', 'Fiber Link', 'Prysmian', 'Tight-Buffered', 'PRY-FL-002', 'Fiber', (SELECT id FROM sites WHERE site_code='SITE-016'), '2022-12-01', 'operational', null, 'Fiber ring north segment'),
  ('AST-021', 'Radio Unit', 'Huawei', 'RRU5258', 'HW-RU-002', '4G', (SELECT id FROM sites WHERE site_code='SITE-015'), '2023-05-12', 'operational', '10.0.7.10', 'Silicon Oasis radio'),
  ('AST-022', 'Power System', 'Huawei', 'PS48300', 'HW-PS-002', 'DC Power', (SELECT id FROM sites WHERE site_code='SITE-015'), '2023-05-12', 'operational', null, 'Silicon Oasis power'),
  ('AST-023', 'Rectifier', 'Huawei', 'R4850G2', 'HW-RC-002', 'Power', (SELECT id FROM sites WHERE site_code='SITE-015'), '2023-05-12', 'faulty', null, 'Rectifier module failure'),
  ('AST-024', 'Microwave Link', 'Ericsson', 'MINI-LINK 6352', 'ERIC-MW-003', 'Microwave', (SELECT id FROM sites WHERE site_code='SITE-009'), '2023-02-28', 'operational', '10.0.8.12', 'Mountain relay microwave'),
  ('AST-025', 'Radio Unit', 'Ericsson', 'RRU 4490', 'ERIC-RU-004', '4G/5G', (SELECT id FROM sites WHERE site_code='SITE-017'), '2023-07-01', 'operational', '10.0.9.10', 'RAK coastal radio'),
  ('AST-026', 'Baseband Unit', 'Ericsson', 'BBU 6630', 'ERIC-BB-003', '5G', (SELECT id FROM sites WHERE site_code='SITE-017'), '2023-07-01', 'operational', '10.0.9.11', 'RAK baseband'),
  ('AST-027', 'Battery System', 'Huawei', 'Battery 100Ah', 'HW-BT-002', 'Backup', (SELECT id FROM sites WHERE site_code='SITE-017'), '2023-07-01', 'operational', null, 'RAK battery bank'),
  ('AST-028', 'Transmission Router', 'Cisco', 'ASR 920', 'CISCO-TR-002', 'IP/MPLS', (SELECT id FROM sites WHERE site_code='SITE-012'), '2022-10-10', 'operational', '10.0.10.1', 'Sharjah port router'),
  ('AST-029', 'Antenna', 'Kathrein', '84221500', 'KTH-AN-002', 'Dual-band', (SELECT id FROM sites WHERE site_code='SITE-006'), '2023-01-20', 'operational', null, 'AD Corniche antenna'),
  ('AST-030', 'Fiber Link', 'Corning', 'SMF-28e', 'CIG-FL-003', 'Fiber', (SELECT id FROM sites WHERE site_code='SITE-012'), '2022-10-10', 'operational', null, 'Sharjah port fiber')
ON CONFLICT (asset_code) DO NOTHING;

-- Teams
INSERT INTO teams (team_name, region, active) VALUES
  ('Dubai North Team', 'Dubai', true),
  ('Abu Dhabi Central Team', 'Abu Dhabi', true),
  ('Northern Emirates Team', 'Sharjah', true)
ON CONFLICT DO NOTHING;

-- Notification Templates
INSERT INTO notification_templates (name, event_type, channel, subject, body, active) VALUES
  ('Critical Alarm Alert', 'critical_alarm', 'in_app', 'CRITICAL ALARM: {site_name}', 'A critical alarm has been detected at {site_name}. Work order {wo_number} has been created.', true),
  ('Work Order Created', 'wo_created', 'in_app', 'New Work Order: {wo_number}', 'Work order {wo_number} has been created for {customer_name} at {site_name}.', true),
  ('Technician Dispatched', 'technician_dispatched', 'in_app', 'Technician Dispatched to {site_name}', 'A technician has been dispatched to {site_name} for work order {wo_number}.', true),
  ('Technician Arrived', 'technician_arrived', 'in_app', 'Technician Arrived at {site_name}', 'The assigned technician has arrived at {site_name}.', true),
  ('Work Completed', 'work_completed', 'in_app', 'Work Completed: {wo_number}', 'Work order {wo_number} has been completed and is pending validation.', true),
  ('SLA Warning', 'sla_warning', 'in_app', 'SLA At Risk: {wo_number}', 'Work order {wo_number} is approaching SLA breach deadline.', true),
  ('SLA Breach', 'sla_breach', 'in_app', 'SLA BREACHED: {wo_number}', 'Work order {wo_number} has breached its SLA deadline.', true),
  ('Work Order Closed', 'incident_closure', 'in_app', 'Work Order Closed: {wo_number}', 'Work order {wo_number} has been validated and closed.', true)
ON CONFLICT DO NOTHING;

-- Root Cause Categories
INSERT INTO root_causes (category, description) VALUES
  ('Power', 'Power supply or electrical issue'),
  ('Transmission', 'Transmission or backhaul failure'),
  ('Radio', 'Radio frequency or antenna issue'),
  ('Hardware', 'Hardware component failure'),
  ('Software', 'Software or firmware bug'),
  ('Configuration', 'Configuration error'),
  ('Fiber', 'Fiber optic cable issue'),
  ('Backhaul', 'Backhaul connectivity loss'),
  ('Environment', 'Environmental factor (heat, humidity, storm)'),
  ('Human Error', 'Operator or technician error'),
  ('Third-Party Issue', 'External party caused the issue'),
  ('Planned Maintenance', 'Scheduled maintenance activity'),
  ('Unknown', 'Root cause not yet determined'),
  ('Other', 'Other category')
ON CONFLICT DO NOTHING;

-- Work Orders (50 work orders with varied statuses)
DO $$
DECLARE
  i int;
  wo_num text;
  site_rec record;
  asset_rec record;
  wo_status text;
  wo_priority text;
  wo_type text;
  sla_id uuid;
  team_id uuid;
  created_ts timestamptz;
  sla_dl timestamptz;
  resp_dl timestamptz;
  arr_dl timestamptz;
  sla_st text;
  ack_ts timestamptz;
  trv_ts timestamptz;
  arr_ts timestamptz;
  wip_ts timestamptz;
  cmp_ts timestamptz;
  cls_ts timestamptz;
  resp_min int;
  trv_min int;
  rep_min int;
  res_min int;
  statuses text[] := ARRAY['NEW','TRIAGED','ASSIGNED','DISPATCHED','ACKNOWLEDGED','TRAVELING','ARRIVED_ON_SITE','DIAGNOSING','WORK_IN_PROGRESS','WAITING_FOR_PARTS','WAITING_FOR_CUSTOMER','TESTING','COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED','CLOSED','CLOSED','CLOSED','CANCELLED'];
  priorities text[] := ARRAY['P1','P2','P2','P3','P3','P3','P4'];
  types text[] := ARRAY['corrective','corrective','preventive','emergency','troubleshooting','installation','inspection','customer_request'];
  descriptions text[] := ARRAY[
    'Critical radio equipment failure - no signal',
    'Microwave link degradation - intermittent connectivity',
    'Power system alarm - rectifier fault',
    'Battery backup failure - low voltage alert',
    'Fiber cut - transmission path down',
    'Baseband unit restart loop - service affected',
    'Antenna alignment issue - sector coverage reduced',
    'Router CPU overload - packet loss detected',
    'Cooling system failure - high temperature alarm',
    'Configuration drift detected after upgrade',
    'Customer complaint - slow data throughput',
    'Planned preventive maintenance - quarterly check',
    'Emergency site visit - security breach at site',
    'Equipment replacement - end of life radio unit',
    'Firmware upgrade - security patch deployment'
  ];
  sla_interval interval;
BEGIN
  FOR i IN 1..50 LOOP
    SELECT * INTO site_rec FROM sites ORDER BY random() LIMIT 1;
    SELECT * INTO asset_rec FROM assets ORDER BY random() LIMIT 1;
    wo_status := statuses[1 + (i % array_length(statuses,1))];
    wo_priority := priorities[1 + (i % array_length(priorities,1))];
    wo_type := types[1 + (i % array_length(types,1))];
    SELECT id INTO sla_id FROM sla_policies WHERE priority = wo_priority LIMIT 1;
    SELECT id INTO team_id FROM teams ORDER BY random() LIMIT 1;
    created_ts := now() - (random() * interval '30 days');

    IF wo_priority = 'P1' THEN sla_interval := interval '2 hours';
    ELSIF wo_priority = 'P2' THEN sla_interval := interval '4 hours';
    ELSIF wo_priority = 'P3' THEN sla_interval := interval '8 hours';
    ELSE sla_interval := interval '24 hours';
    END IF;
    sla_dl := created_ts + sla_interval;
    resp_dl := created_ts + interval '15 minutes';
    arr_dl := created_ts + interval '60 minutes';

    IF wo_status = 'CLOSED' THEN
      sla_st := CASE WHEN random() > 0.8 THEN 'breached' WHEN random() > 0.6 THEN 'at_risk' ELSE 'normal' END;
    ELSIF sla_dl < now() THEN
      sla_st := 'breached';
    ELSIF sla_dl < now() + interval '1 hour' THEN
      sla_st := 'at_risk';
    ELSE
      sla_st := 'normal';
    END IF;

    ack_ts := CASE WHEN wo_status NOT IN ('NEW','TRIAGED','ASSIGNED') THEN created_ts + interval '10 minutes' ELSE null END;
    trv_ts := CASE WHEN wo_status IN ('TRAVELING','ARRIVED_ON_SITE','DIAGNOSING','WORK_IN_PROGRESS','TESTING','COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED') THEN created_ts + interval '20 minutes' ELSE null END;
    arr_ts := CASE WHEN wo_status IN ('ARRIVED_ON_SITE','DIAGNOSING','WORK_IN_PROGRESS','TESTING','COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED') THEN created_ts + interval '45 minutes' ELSE null END;
    wip_ts := CASE WHEN wo_status IN ('WORK_IN_PROGRESS','TESTING','COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED') THEN created_ts + interval '50 minutes' ELSE null END;
    cmp_ts := CASE WHEN wo_status IN ('COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED') THEN created_ts + interval '90 minutes' ELSE null END;
    cls_ts := CASE WHEN wo_status IN ('VALIDATED','CLOSED') THEN created_ts + interval '100 minutes' ELSE null END;
    resp_min := CASE WHEN wo_status IN ('VALIDATED','CLOSED') THEN 10 ELSE null END;
    trv_min := CASE WHEN wo_status IN ('ARRIVED_ON_SITE','DIAGNOSING','WORK_IN_PROGRESS','TESTING','COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED') THEN 25 ELSE null END;
    rep_min := CASE WHEN wo_status IN ('COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED') THEN 40 ELSE null END;
    res_min := CASE WHEN wo_status IN ('VALIDATED','CLOSED') THEN 100 ELSE null END;

    wo_num := 'WO-' || to_char(created_ts, 'YYYYMMDD') || '-' || lpad(i::text, 4, '0');

    INSERT INTO work_orders (
      wo_number, customer_id, site_id, asset_id, work_type, priority, severity,
      problem_description, alarm_id, sla_policy_id, sla_deadline, response_deadline, arrival_deadline,
      status, team_id, created_by, created_at, updated_at,
      sla_status, acknowledged_at, travel_start_at, arrived_at, work_in_progress_at,
      completed_at, closed_at, actual_start, actual_completion,
      response_time_minutes, travel_time_minutes, repair_time_minutes, resolution_time_minutes
    ) VALUES (
      wo_num, site_rec.customer_id, site_rec.id, asset_rec.id, wo_type, wo_priority,
      CASE WHEN wo_priority = 'P1' THEN 'critical' WHEN wo_priority = 'P2' THEN 'major' ELSE 'minor' END,
      descriptions[1 + (i % array_length(descriptions,1))],
      'ALM-' || lpad((10000 + i)::text, 5, '0'),
      sla_id, sla_dl, resp_dl, arr_dl,
      wo_status, team_id, null, created_ts, created_ts,
      sla_st, ack_ts, trv_ts, arr_ts, wip_ts,
      cmp_ts, cls_ts, wip_ts, cmp_ts,
      resp_min, trv_min, rep_min, res_min
    );

    INSERT INTO work_order_status_history (work_order_id, previous_status, new_status, comment, created_at)
    SELECT id, null, 'NEW', 'Work order created', created_ts FROM work_orders WHERE wo_number = wo_num;

    IF wo_status != 'NEW' THEN
      INSERT INTO work_order_status_history (work_order_id, previous_status, new_status, comment, created_at)
      SELECT id, 'NEW', wo_status, 'Status updated to ' || wo_status, created_ts + interval '5 minutes' FROM work_orders WHERE wo_number = wo_num;
    END IF;
  END LOOP;
END $$;
