export type RoleName = 'super_admin' | 'om_manager' | 'noc_operator' | 'front_office' | 'technician';

export type WorkOrderStatus =
  | 'NEW' | 'TRIAGED' | 'ASSIGNED' | 'DISPATCHED' | 'ACKNOWLEDGED'
  | 'TRAVELING' | 'ARRIVED_ON_SITE' | 'DIAGNOSING' | 'WORK_IN_PROGRESS'
  | 'WAITING_FOR_PARTS' | 'WAITING_FOR_CUSTOMER' | 'TEMPORARILY_RESTORED'
  | 'TESTING' | 'COMPLETED' | 'PENDING_VALIDATION' | 'VALIDATED'
  | 'CLOSED' | 'CANCELLED';

export type Priority = 'P1' | 'P2' | 'P3' | 'P4';
export type Severity = 'critical' | 'major' | 'minor' | 'warning';
export type SLAStatus = 'normal' | 'at_risk' | 'breached';
export type WorkType =
  | 'corrective' | 'preventive' | 'emergency' | 'installation'
  | 'inspection' | 'troubleshooting' | 'upgrade' | 'decommissioning' | 'customer_request';

export interface Role {
  id: string;
  name: RoleName;
  description: string | null;
}

export interface Profile {
  id: string;
  user_id: string;
  role_id: string | null;
  role?: Role | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  active: boolean;
}

export interface Customer {
  id: string;
  customer_code: string;
  organization_name: string;
  customer_type: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  address: string | null;
  account_manager: string | null;
  contract_reference: string | null;
  service_level: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  customer_id: string | null;
  first_name: string;
  last_name: string;
  job_title: string | null;
  department: string | null;
  phone: string | null;
  secondary_phone: string | null;
  email: string | null;
  preferred_channel: string;
  notification_language: string;
  contact_priority: string;
  active: boolean;
}

export interface AlertRecipient {
  id: string;
  name: string;
  organization: string | null;
  customer_id: string | null;
  customer?: Customer | null;
  role: string | null;
  phone: string | null;
  email: string | null;
  whatsapp_number: string | null;
  preferred_language: string;
  preferred_channel: string;
  notification_priority: string;
  notification_types: string[];
  active: boolean;
}

export interface Site {
  id: string;
  site_code: string;
  site_name: string;
  customer_id: string | null;
  customer?: Customer | null;
  site_type: string | null;
  region: string | null;
  city: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  access_instructions: string | null;
  security_contact: string | null;
  operating_hours: string | null;
  site_criticality: string;
  sla_level: string | null;
  status: string;
}

export interface Asset {
  id: string;
  asset_code: string;
  equipment_type: string;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  technology: string | null;
  site_id: string | null;
  site?: Site | null;
  installation_date: string | null;
  warranty_expiry: string | null;
  maintenance_contract: string | null;
  operational_status: string;
  ip_address: string | null;
  notes: string | null;
}

export interface Technician {
  id: string;
  profile_id: string | null;
  profile?: Profile | null;
  employee_code: string | null;
  specialization: string | null;
  skills: string[];
  certification_level: string | null;
  current_status: string;
  current_latitude: number | null;
  current_longitude: number | null;
  last_gps_update: string | null;
}

export interface Team {
  id: string;
  team_name: string;
  region: string | null;
  supervisor_id: string | null;
  active: boolean;
}

export interface Vehicle {
  id: string;
  vehicle_code: string;
  plate_number: string | null;
  vehicle_type: string | null;
  team_id: string | null;
  assigned_technician_id: string | null;
  status: string;
}

export interface SLAPolicy {
  id: string;
  name: string;
  priority: string;
  customer_id: string | null;
  work_type: string | null;
  response_time_minutes: number;
  arrival_time_minutes: number;
  resolution_time_minutes: number;
  active: boolean;
}

export interface WorkOrder {
  id: string;
  wo_number: string;
  incident_number: string | null;
  alarm_id: string | null;
  customer_id: string | null;
  customer?: Customer | null;
  site_id: string | null;
  site?: Site | null;
  asset_id: string | null;
  asset?: Asset | null;
  work_type: string;
  category: string | null;
  subcategory: string | null;
  priority: Priority;
  severity: Severity;
  problem_description: string | null;
  alarm_description: string | null;
  first_occurrence: string | null;
  last_occurrence: string | null;
  impact: string | null;
  affected_services_count: number | null;
  suspected_cause: string | null;
  initial_diagnosis: string | null;
  sla_policy_id: string | null;
  sla_policy?: SLAPolicy | null;
  sla_deadline: string | null;
  response_deadline: string | null;
  arrival_deadline: string | null;
  status: WorkOrderStatus;
  team_id: string | null;
  team?: Team | null;
  supervisor_id: string | null;
  assigned_technician_id: string | null;
  assigned_technician?: Technician | null;
  secondary_technician_id: string | null;
  vehicle_id: string | null;
  required_skills: string[];
  planned_start: string | null;
  planned_end: string | null;
  actual_start: string | null;
  actual_completion: string | null;
  acknowledged_at: string | null;
  travel_start_at: string | null;
  arrived_at: string | null;
  work_in_progress_at: string | null;
  testing_at: string | null;
  completed_at: string | null;
  validated_at: string | null;
  closed_at: string | null;
  response_time_minutes: number | null;
  travel_time_minutes: number | null;
  repair_time_minutes: number | null;
  resolution_time_minutes: number | null;
  sla_status: SLAStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkOrderStatusHistory {
  id: string;
  work_order_id: string;
  previous_status: string | null;
  new_status: WorkOrderStatus;
  changed_by: string | null;
  comment: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface WorkOrderComment {
  id: string;
  work_order_id: string;
  author_id: string | null;
  author?: Profile | null;
  comment: string;
  is_internal: boolean;
  created_at: string;
}

export interface WorkOrderActivity {
  id: string;
  work_order_id: string;
  technician_id: string | null;
  activity_type: string;
  description: string | null;
  work_performed: string | null;
  configuration_changes: string | null;
  equipment_replaced: string | null;
  reset_performed: boolean;
  parameter_changes: string | null;
  cleaning_performed: boolean;
  cabling_work: string | null;
  software_firmware_work: string | null;
  measurements: string | null;
  test_results: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface Checklist {
  id: string;
  name: string;
  work_type: string | null;
  description: string | null;
  active: boolean;
}

export interface ChecklistItem {
  id: string;
  checklist_id: string;
  label: string;
  description: string | null;
  required: boolean;
  sort_order: number;
}

export interface WorkOrderPart {
  id: string;
  work_order_id: string;
  part_id: string | null;
  part_number: string | null;
  description: string | null;
  quantity: number;
  serial_number: string | null;
  condition: string | null;
  source: string | null;
}

export interface Attachment {
  id: string;
  work_order_id: string | null;
  uploaded_by: string | null;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  attachment_type: string;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface WorkOrderRootCause {
  id: string;
  work_order_id: string;
  root_cause_category: string;
  root_cause: string | null;
  contributing_factor: string | null;
  corrective_action: string | null;
  preventive_action: string | null;
  rca_description: string | null;
  created_at: string;
}

export interface CustomerSignature {
  id: string;
  work_order_id: string;
  representative_name: string;
  company: string | null;
  position: string | null;
  phone: string | null;
  comment: string | null;
  accepted: boolean;
  rejection_reason: string | null;
  signature_data: string | null;
  signed_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  notification_type: string;
  related_work_order_id: string | null;
  channel: string;
  read: boolean;
  created_at: string;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  event_type: string;
  channel: string;
  subject: string | null;
  body: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  user?: Profile | null;
  action: string;
  object_type: string | null;
  object_id: string | null;
  previous_value: string | null;
  new_value: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}
