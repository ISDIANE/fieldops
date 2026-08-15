import { WorkOrderStatus, Priority, Severity, WorkType, SLAStatus } from './types';

export const WORK_ORDER_STATUSES: { value: WorkOrderStatus; label: string; color: string }[] = [
  { value: 'NEW', label: 'New', color: 'bg-slate-500' },
  { value: 'TRIAGED', label: 'Triaged', color: 'bg-blue-500' },
  { value: 'ASSIGNED', label: 'Assigned', color: 'bg-indigo-500' },
  { value: 'DISPATCHED', label: 'Dispatched', color: 'bg-cyan-500' },
  { value: 'ACKNOWLEDGED', label: 'Acknowledged', color: 'bg-teal-500' },
  { value: 'TRAVELING', label: 'Traveling', color: 'bg-sky-500' },
  { value: 'ARRIVED_ON_SITE', label: 'Arrived on Site', color: 'bg-green-500' },
  { value: 'DIAGNOSING', label: 'Diagnosing', color: 'bg-amber-500' },
  { value: 'WORK_IN_PROGRESS', label: 'Work in Progress', color: 'bg-orange-500' },
  { value: 'WAITING_FOR_PARTS', label: 'Waiting for Parts', color: 'bg-yellow-500' },
  { value: 'WAITING_FOR_CUSTOMER', label: 'Waiting for Customer', color: 'bg-violet-500' },
  { value: 'TEMPORARILY_RESTORED', label: 'Temporarily Restored', color: 'bg-lime-500' },
  { value: 'TESTING', label: 'Testing', color: 'bg-purple-500' },
  { value: 'COMPLETED', label: 'Completed', color: 'bg-emerald-600' },
  { value: 'PENDING_VALIDATION', label: 'Pending Validation', color: 'bg-orange-600' },
  { value: 'VALIDATED', label: 'Validated', color: 'bg-green-600' },
  { value: 'CLOSED', label: 'Closed', color: 'bg-slate-700' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-600' },
];

export const PRIORITIES: { value: Priority; label: string; color: string; textColor: string; borderColor: string }[] = [
  { value: 'P1', label: 'P1 — Critical', color: 'bg-red-100', textColor: 'text-red-700', borderColor: 'border-red-300' },
  { value: 'P2', label: 'P2 — High', color: 'bg-orange-100', textColor: 'text-orange-700', borderColor: 'border-orange-300' },
  { value: 'P3', label: 'P3 — Medium', color: 'bg-yellow-100', textColor: 'text-yellow-700', borderColor: 'border-yellow-300' },
  { value: 'P4', label: 'P4 — Low', color: 'bg-green-100', textColor: 'text-green-700', borderColor: 'border-green-300' },
];

export const SEVERITIES: { value: Severity; label: string; color: string }[] = [
  { value: 'critical', label: 'Critical', color: 'bg-red-500' },
  { value: 'major', label: 'Major', color: 'bg-orange-500' },
  { value: 'minor', label: 'Minor', color: 'bg-yellow-500' },
  { value: 'warning', label: 'Warning', color: 'bg-blue-500' },
];

export const WORK_TYPES: { value: WorkType; label: string }[] = [
  { value: 'corrective', label: 'Corrective Maintenance' },
  { value: 'preventive', label: 'Preventive Maintenance' },
  { value: 'emergency', label: 'Emergency Maintenance' },
  { value: 'installation', label: 'Installation' },
  { value: 'inspection', label: 'Inspection' },
  { value: 'troubleshooting', label: 'Troubleshooting' },
  { value: 'upgrade', label: 'Upgrade' },
  { value: 'decommissioning', label: 'Decommissioning' },
  { value: 'customer_request', label: 'Customer Request' },
];

export const SLA_STATUSES: { value: SLAStatus; label: string; color: string; textColor: string }[] = [
  { value: 'normal', label: 'Normal', color: 'bg-green-100', textColor: 'text-green-700' },
  { value: 'at_risk', label: 'At Risk', color: 'bg-amber-100', textColor: 'text-amber-700' },
  { value: 'breached', label: 'Breached', color: 'bg-red-100', textColor: 'text-red-700' },
];

export const ROOT_CAUSE_CATEGORIES = [
  'Power', 'Transmission', 'Radio', 'Hardware', 'Software', 'Configuration',
  'Fiber', 'Backhaul', 'Environment', 'Human Error', 'Third-Party Issue',
  'Planned Maintenance', 'Unknown', 'Other',
];

export const NOTIFICATION_TYPES = [
  'critical_alarm', 'major_alarm', 'minor_alarm', 'wo_created', 'technician_dispatched',
  'technician_arrived', 'work_completed', 'sla_warning', 'sla_breach',
  'incident_closure', 'planned_maintenance', 'emergency_maintenance',
];

export const NOTIFICATION_CHANNELS = ['in_app', 'email', 'sms', 'whatsapp'];

export function getStatusInfo(status: WorkOrderStatus) {
  return WORK_ORDER_STATUSES.find((s) => s.value === status) || WORK_ORDER_STATUSES[0];
}

export function getPriorityInfo(priority: Priority) {
  return PRIORITIES.find((p) => p.value === priority) || PRIORITIES[2];
}

export function getSeverityInfo(severity: Severity) {
  return SEVERITIES.find((s) => s.value === severity) || SEVERITIES[2];
}

export function getSLAStatusInfo(status: SLAStatus) {
  return SLA_STATUSES.find((s) => s.value === status) || SLA_STATUSES[0];
}

export function formatTimeRemaining(deadline: string | null): string {
  if (!deadline) return '—';
  const now = new Date();
  const dl = new Date(deadline);
  const diff = dl.getTime() - now.getTime();
  if (diff <= 0) return 'Breached';
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (100 * 60 * 60)) / (1000 * 60));
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  return `${hours}h ${minutes}m`;
}

export function formatDuration(minutes: number | null): string {
  if (minutes === null || minutes === undefined) return '—';
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
