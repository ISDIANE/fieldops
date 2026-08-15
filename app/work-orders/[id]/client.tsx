'use client';

import { useEffect, useState, useCallback } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { useAuth } from '@/lib/auth-context';
import {
  WorkOrder, WorkOrderStatusHistory, WorkOrderComment, WorkOrderActivity,
  WorkOrderPart, Attachment, WorkOrderRootCause, CustomerSignature,
  Profile, Technician, RoleName,
} from '@/lib/types';
import { StatusBadge, PriorityBadge, SLAStatusBadge } from '@/components/shared/badges';
import { getStatusInfo, formatTimeRemaining, formatDuration, ROOT_CAUSE_CATEGORIES } from '@/lib/constants';
import { format } from 'date-fns';
import Link from 'next/link';
import {
  ArrowLeft, Clock, MapPin, Phone, Navigation, CheckCircle2, XCircle,
  MessageSquare, Wrench, Package, FileText, ClipboardCheck, AlertTriangle,
  PenSquare, Send, Loader2, Truck, PlayCircle, Save,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function WorkOrderDetailClient() {
  const [id, setId] = useState<string>('');

  useEffect(() => {
    const path = window.location.pathname.split('/');
    const woId = path[path.length - 1] || path[path.length - 2] || '';
    setId(woId);
  }, []);

  if (!id) {
    return (
      <ProtectedRoute>
        <AppShell>
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AppShell>
        <DetailContent id={id} />
      </AppShell>
    </ProtectedRoute>
  );
}

function DetailContent({ id }: { id: string }) {
  const { profile } = useAuth();
  const roleName = (profile?.role as any)?.name as RoleName | undefined;
  const [wo, setWo] = useState<WorkOrder | null>(null);
  const [history, setHistory] = useState<WorkOrderStatusHistory[]>([]);
  const [comments, setComments] = useState<WorkOrderComment[]>([]);
  const [activities, setActivities] = useState<WorkOrderActivity[]>([]);
  const [parts, setParts] = useState<WorkOrderPart[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [rootCauses, setRootCauses] = useState<WorkOrderRootCause[]>([]);
  const [signatures, setSignatures] = useState<CustomerSignature[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'timeline' | 'activities' | 'comments' | 'parts' | 'attachments' | 'checklist' | 'rca' | 'validation'>('timeline');
  const [newComment, setNewComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchAll = useCallback(async () => {
    const [woRes, histRes, comRes, actRes, partsRes, attRes, rcaRes, sigRes] = await Promise.all([
      supabase.from('work_orders').select('*, customer:customers(*), site:sites(*), asset:assets(*), assigned_technician:technicians(*, profile:profiles(*)), team:teams(*), sla_policy:sla_policies(*)').eq('id', id).maybeSingle(),
      supabase.from('work_order_status_history').select('*').eq('work_order_id', id).order('created_at', { ascending: true }),
      supabase.from('work_order_comments').select('*, author:profiles(*)').eq('work_order_id', id).order('created_at', { ascending: false }),
      supabase.from('work_order_activities').select('*').eq('work_order_id', id).order('created_at', { ascending: false }),
      supabase.from('work_order_parts').select('*').eq('work_order_id', id).order('created_at', { ascending: false }),
      supabase.from('attachments').select('*').eq('work_order_id', id).order('created_at', { ascending: false }),
      supabase.from('work_order_root_causes').select('*').eq('work_order_id', id).order('created_at', { ascending: false }),
      supabase.from('customer_signatures').select('*').eq('work_order_id', id).order('signed_at', { ascending: false }),
    ]);

    setWo(woRes.data as WorkOrder | null);
    setHistory(histRes.data as WorkOrderStatusHistory[] || []);
    setComments(comRes.data as WorkOrderComment[] || []);
    setActivities(actRes.data as WorkOrderActivity[] || []);
    setParts(partsRes.data as WorkOrderPart[] || []);
    setAttachments(attRes.data as Attachment[] || []);
    setRootCauses(rcaRes.data as WorkOrderRootCause[] || []);
    setSignatures(sigRes.data as CustomerSignature[] || []);
    setLoading(false);
  }, [id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const updateStatus = async (newStatus: string, comment?: string) => {
    if (!wo || !profile) return;
    setUpdatingStatus(true);
    const updates: any = { status: newStatus };

    const now = new Date().toISOString();
    switch (newStatus) {
      case 'ACKNOWLEDGED': updates.acknowledged_at = now; break;
      case 'TRAVELING': updates.travel_start_at = now; break;
      case 'ARRIVED_ON_SITE': updates.arrived_at = now; break;
      case 'WORK_IN_PROGRESS': updates.work_in_progress_at = now; updates.actual_start = now; break;
      case 'TESTING': updates.testing_at = now; break;
      case 'COMPLETED': updates.completed_at = now; updates.actual_completion = now; break;
      case 'VALIDATED': updates.validated_at = now; break;
      case 'CLOSED': updates.closed_at = now; break;
    }

    if (newStatus === 'CLOSED' && wo.created_at) {
      const created = new Date(wo.created_at);
      const closed = new Date(now);
      updates.resolution_time_minutes = Math.round((closed.getTime() - created.getTime()) / 60000);
      if (wo.acknowledged_at) {
        updates.response_time_minutes = Math.round((new Date(wo.acknowledged_at).getTime() - created.getTime()) / 60000);
      }
      if (wo.travel_start_at && wo.arrived_at) {
        updates.travel_time_minutes = Math.round((new Date(wo.arrived_at).getTime() - new Date(wo.travel_start_at).getTime()) / 60000);
      }
      if (wo.arrived_at) {
        updates.repair_time_minutes = Math.round((closed.getTime() - new Date(wo.arrived_at).getTime()) / 60000);
      }
    }

    await supabase.from('work_orders').update(updates).eq('id', wo.id);
    await supabase.from('work_order_status_history').insert({
      work_order_id: wo.id,
      previous_status: wo.status,
      new_status: newStatus,
      changed_by: profile.id,
      comment: comment || `Status changed to ${newStatus}`,
    });
    setUpdatingStatus(false);
    fetchAll();
  };

  const submitComment = async () => {
    if (!newComment.trim() || !wo || !profile) return;
    setPosting(true);
    await supabase.from('work_order_comments').insert({
      work_order_id: wo.id,
      author_id: profile.id,
      comment: newComment,
      is_internal: true,
    });
    setNewComment('');
    setPosting(false);
    fetchAll();
  };

  if (loading) {
    return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!wo) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <p className="text-sm text-muted-foreground">Work order not found</p>
        <Link href="/work-orders" className="text-sm text-primary hover:underline">Back to Work Orders</Link>
      </div>
    );
  }

  const isTechnician = roleName === 'technician';
  const tabs = [
    { id: 'timeline' as const, label: 'Timeline', icon: Clock },
    { id: 'activities' as const, label: 'Activities', icon: Wrench },
    { id: 'comments' as const, label: 'Comments', icon: MessageSquare },
    { id: 'parts' as const, label: 'Parts', icon: Package },
    { id: 'attachments' as const, label: 'Attachments', icon: FileText },
    { id: 'rca' as const, label: 'Root Cause', icon: AlertTriangle },
    { id: 'validation' as const, label: 'Validation', icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Link href="/work-orders" className="rounded-md p-1.5 text-muted-foreground hover:bg-muted">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-mono text-xl font-bold">{wo.wo_number}</h1>
              <PriorityBadge priority={wo.priority} size="xs" />
              <StatusBadge status={wo.status} size="xs" />
              <SLAStatusBadge status={wo.sla_status} size="xs" />
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {wo.customer?.organization_name} / {wo.site?.site_name}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <InfoField label="Work Type" value={wo.work_type.replace(/_/g, ' ')} />
              <InfoField label="Severity" value={wo.severity} />
              <InfoField label="Incident #" value={wo.incident_number || '—'} />
              <InfoField label="Alarm ID" value={wo.alarm_id || '—'} />
              <InfoField label="Asset" value={wo.asset?.equipment_type || '—'} />
              <InfoField label="Technician" value={wo.assigned_technician?.profile ? `${wo.assigned_technician.profile.first_name} ${wo.assigned_technician.profile.last_name}` : 'Unassigned'} />
              <InfoField label="Created" value={format(new Date(wo.created_at), 'MMM d, yyyy HH:mm')} />
              <InfoField label="SLA Deadline" value={wo.sla_deadline ? format(new Date(wo.sla_deadline), 'MMM d, HH:mm') : '—'} />
            </div>
            {wo.problem_description && (
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Problem Description</p>
                <p className="text-sm">{wo.problem_description}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {wo.site?.latitude && wo.site?.longitude && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${wo.site.latitude}&mlon=${wo.site.longitude}&zoom=17`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                <Navigation className="h-3.5 w-3.5" /> Navigate to Site
              </a>
            )}
            {wo.site?.security_contact && (
              <a href={`tel:${wo.site.security_contact}`} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted">
                <Phone className="h-3.5 w-3.5" /> Call Site
              </a>
            )}
          </div>

          {isTechnician && wo.assigned_technician_id && (
            <div className="sticky top-0 z-10 flex flex-wrap gap-2 rounded-lg border border-border bg-card p-3 shadow-sm">
              {wo.status === 'ASSIGNED' && (
                <>
                  <ActionButton onClick={() => updateStatus('ACKNOWLEDGED')} loading={updatingStatus} icon={CheckCircle2} label="Accept" color="bg-green-600" />
                  <ActionButton onClick={() => updateStatus('CANCELLED', 'Rejected by technician')} loading={updatingStatus} icon={XCircle} label="Reject" color="bg-red-600" />
                </>
              )}
              {wo.status === 'ACKNOWLEDGED' && <ActionButton onClick={() => updateStatus('TRAVELING')} loading={updatingStatus} icon={Truck} label="Start Travel" color="bg-blue-600" />}
              {wo.status === 'TRAVELING' && <ActionButton onClick={() => updateStatus('ARRIVED_ON_SITE')} loading={updatingStatus} icon={MapPin} label="Arrived on Site" color="bg-teal-600" />}
              {wo.status === 'ARRIVED_ON_SITE' && <ActionButton onClick={() => updateStatus('DIAGNOSING')} loading={updatingStatus} icon={Wrench} label="Start Diagnosis" color="bg-amber-600" />}
              {wo.status === 'DIAGNOSING' && <ActionButton onClick={() => updateStatus('WORK_IN_PROGRESS')} loading={updatingStatus} icon={PlayCircle} label="Start Work" color="bg-orange-600" />}
              {wo.status === 'WORK_IN_PROGRESS' && <ActionButton onClick={() => updateStatus('TESTING')} loading={updatingStatus} icon={CheckCircle2} label="Start Testing" color="bg-purple-600" />}
              {wo.status === 'TESTING' && <ActionButton onClick={() => updateStatus('COMPLETED')} loading={updatingStatus} icon={CheckCircle2} label="Complete" color="bg-emerald-600" />}
            </div>
          )}

          {!isTechnician && wo.status !== 'CLOSED' && wo.status !== 'CANCELLED' && (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-3">
              <span className="text-xs font-medium text-muted-foreground">Update Status:</span>
              <select
                value={wo.status}
                onChange={(e) => updateStatus(e.target.value)}
                disabled={updatingStatus}
                className="rounded-md border border-input bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              >
                {['NEW','TRIAGED','ASSIGNED','DISPATCHED','ACKNOWLEDGED','TRAVELING','ARRIVED_ON_SITE','DIAGNOSING','WORK_IN_PROGRESS','WAITING_FOR_PARTS','WAITING_FOR_CUSTOMER','TEMPORARILY_RESTORED','TESTING','COMPLETED','PENDING_VALIDATION','VALIDATED','CLOSED','CANCELLED'].map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          )}

          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="flex overflow-x-auto border-b border-border scrollbar-thin">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-colors',
                    activeTab === tab.id ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <tab.icon className="h-3.5 w-3.5" /> {tab.label}
                </button>
              ))}
            </div>
            <div className="p-4">
              {activeTab === 'timeline' && <TimelineTab history={history} />}
              {activeTab === 'activities' && <ActivitiesTab activities={activities} woId={wo.id} profileId={profile?.id} onRefresh={fetchAll} />}
              {activeTab === 'comments' && <CommentsTab comments={comments} newComment={newComment} setNewComment={setNewComment} submitComment={submitComment} posting={posting} />}
              {activeTab === 'parts' && <PartsTab parts={parts} woId={wo.id} onRefresh={fetchAll} />}
              {activeTab === 'attachments' && <AttachmentsTab attachments={attachments} woId={wo.id} onRefresh={fetchAll} />}
              {activeTab === 'rca' && <RCATab rootCauses={rootCauses} woId={wo.id} profileId={profile?.id} onRefresh={fetchAll} />}
              {activeTab === 'validation' && <ValidationTab signatures={signatures} woId={wo.id} onRefresh={fetchAll} />}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="mb-3 text-sm font-semibold">SLA Status</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">SLA Status</span>
                <SLAStatusBadge status={wo.sla_status} size="xs" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Time Remaining</span>
                <span className="text-sm font-semibold tabular-nums">{formatTimeRemaining(wo.sla_deadline)}</span>
              </div>
              {wo.response_time_minutes !== null && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Response Time</span>
                  <span className="text-sm font-medium">{formatDuration(wo.response_time_minutes)}</span>
                </div>
              )}
              {wo.travel_time_minutes !== null && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Travel Time</span>
                  <span className="text-sm font-medium">{formatDuration(wo.travel_time_minutes)}</span>
                </div>
              )}
              {wo.repair_time_minutes !== null && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Repair Time</span>
                  <span className="text-sm font-medium">{formatDuration(wo.repair_time_minutes)}</span>
                </div>
              )}
              {wo.resolution_time_minutes !== null && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Resolution Time</span>
                  <span className="text-sm font-medium">{formatDuration(wo.resolution_time_minutes)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="mb-3 text-sm font-semibold">Contacts</h3>
            <div className="space-y-3">
              {wo.site && (
                <div>
                  <p className="text-xs font-medium">Site</p>
                  <p className="text-xs text-muted-foreground">{wo.site.site_name}</p>
                  <p className="text-xs text-muted-foreground">{wo.site.address || '—'}</p>
                  {wo.site.security_contact && <p className="text-xs text-muted-foreground">Security: {wo.site.security_contact}</p>}
                </div>
              )}
              {wo.assigned_technician?.profile && (
                <div>
                  <p className="text-xs font-medium">Technician</p>
                  <p className="text-xs text-muted-foreground">{wo.assigned_technician.profile.first_name} {wo.assigned_technician.profile.last_name}</p>
                  {wo.assigned_technician.profile.phone && <p className="text-xs text-muted-foreground">{wo.assigned_technician.profile.phone}</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="text-sm font-medium capitalize">{value}</p>
    </div>
  );
}

function ActionButton({ onClick, loading, icon: Icon, label, color }: { onClick: () => void; loading: boolean; icon: React.ComponentType<{ className?: string }>; label: string; color: string }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={cn('flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50', color)}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
      {label}
    </button>
  );
}

function TimelineTab({ history }: { history: WorkOrderStatusHistory[] }) {
  if (history.length === 0) return <p className="text-sm text-muted-foreground">No status changes recorded</p>;
  return (
    <div className="space-y-3">
      {history.map((h, idx) => {
        const info = getStatusInfo(h.new_status as any);
        return (
          <div key={h.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn('flex h-7 w-7 items-center justify-center rounded-full text-white', `bg-${info.color.split('-')[0]}-${info.color.split('-')[1]}`)}>
                <div className={cn('h-3 w-3 rounded-full', info.color)} />
              </div>
              {idx < history.length - 1 && <div className="w-px flex-1 bg-border" />}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{info.label}</span>
              </div>
              {h.comment && <p className="text-xs text-muted-foreground mt-0.5">{h.comment}</p>}
              <p className="text-[10px] text-muted-foreground mt-1">{format(new Date(h.created_at), 'MMM d, yyyy HH:mm:ss')}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CommentsTab({ comments, newComment, setNewComment, submitComment, posting }: {
  comments: WorkOrderComment[]; newComment: string; setNewComment: (v: string) => void; submitComment: () => void; posting: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          rows={2}
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <button
          onClick={submitComment}
          disabled={posting || !newComment.trim()}
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 self-start"
        >
          {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Send
        </button>
      </div>
      <div className="space-y-3">
        {comments.length === 0 ? <p className="text-sm text-muted-foreground">No comments yet</p> : comments.map((c) => (
          <div key={c.id} className="rounded-md border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">{c.author?.first_name} {c.author?.last_name}</span>
              <span className="text-[10px] text-muted-foreground">{format(new Date(c.created_at), 'MMM d, HH:mm')}</span>
            </div>
            <p className="mt-1 text-sm">{c.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivitiesTab({ activities, woId, profileId, onRefresh }: { activities: WorkOrderActivity[]; woId: string; profileId?: string; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ activity_type: 'diagnosis', description: '', work_performed: '', measurements: '', test_results: '' });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    await supabase.from('work_order_activities').insert({ work_order_id: woId, ...form });
    setForm({ activity_type: 'diagnosis', description: '', work_performed: '', measurements: '', test_results: '' });
    setShowForm(false);
    setSaving(false);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
        <PenSquare className="h-3.5 w-3.5" /> Record Activity
      </button>
      {showForm && (
        <div className="space-y-3 rounded-md border border-border p-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Activity Type</label>
            <select value={form.activity_type} onChange={(e) => setForm({ ...form, activity_type: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="diagnosis">Diagnosis</option>
              <option value="repair">Repair</option>
              <option value="replacement">Replacement</option>
              <option value="testing">Testing</option>
              <option value="configuration">Configuration</option>
              <option value="inspection">Inspection</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Work Performed</label>
            <textarea value={form.work_performed} onChange={(e) => setForm({ ...form, work_performed: e.target.value })} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Measurements</label>
            <input value={form.measurements} onChange={(e) => setForm({ ...form, measurements: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Test Results</label>
            <input value={form.test_results} onChange={(e) => setForm({ ...form, test_results: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <button onClick={submit} disabled={saving} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save Activity
          </button>
        </div>
      )}
      <div className="space-y-2">
        {activities.length === 0 ? <p className="text-sm text-muted-foreground">No activities recorded</p> : activities.map((a) => (
          <div key={a.id} className="rounded-md border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold capitalize">{a.activity_type}</span>
              <span className="text-[10px] text-muted-foreground">{format(new Date(a.created_at), 'MMM d, HH:mm')}</span>
            </div>
            {a.description && <p className="mt-1 text-sm">{a.description}</p>}
            {a.work_performed && <p className="mt-1 text-xs text-muted-foreground">Work: {a.work_performed}</p>}
            {a.measurements && <p className="text-xs text-muted-foreground">Measurements: {a.measurements}</p>}
            {a.test_results && <p className="text-xs text-muted-foreground">Tests: {a.test_results}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function PartsTab({ parts, woId, onRefresh }: { parts: WorkOrderPart[]; woId: string; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ part_number: '', description: '', quantity: '1', serial_number: '', condition: 'new', source: '' });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    await supabase.from('work_order_parts').insert({
      work_order_id: woId,
      part_number: form.part_number || null,
      description: form.description || null,
      quantity: parseInt(form.quantity) || 1,
      serial_number: form.serial_number || null,
      condition: form.condition || null,
      source: form.source || null,
    });
    setForm({ part_number: '', description: '', quantity: '1', serial_number: '', condition: 'new', source: '' });
    setShowForm(false);
    setSaving(false);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
        <Package className="h-3.5 w-3.5" /> Add Part
      </button>
      {showForm && (
        <div className="grid grid-cols-2 gap-3 rounded-md border border-border p-3">
          <input placeholder="Part Number" value={form.part_number} onChange={(e) => setForm({ ...form, part_number: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <input type="number" placeholder="Qty" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <input placeholder="Serial Number" value={form.serial_number} onChange={(e) => setForm({ ...form, serial_number: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="new">New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
          <input placeholder="Source/Warehouse" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <button onClick={submit} disabled={saving} className="col-span-2 flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save Part
          </button>
        </div>
      )}
      <div className="space-y-2">
        {parts.length === 0 ? <p className="text-sm text-muted-foreground">No parts used</p> : parts.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-md border border-border p-3">
            <div>
              <p className="text-sm font-medium">{p.part_number || p.description || 'Unknown part'}</p>
              {p.description && p.part_number && <p className="text-xs text-muted-foreground">{p.description}</p>}
              {p.serial_number && <p className="text-xs text-muted-foreground">S/N: {p.serial_number}</p>}
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold">x{p.quantity}</p>
              <p className="text-xs text-muted-foreground capitalize">{p.condition}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AttachmentsTab({ attachments, woId, onRefresh }: { attachments: Attachment[]; woId: string; onRefresh: () => void }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const fileName = `${woId}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from('attachments').upload(fileName, file);
      if (!uploadError) {
        await supabase.from('attachments').insert({
          work_order_id: woId,
          file_name: file.name,
          file_path: fileName,
          file_type: file.type,
          file_size: file.size,
          attachment_type: file.type.startsWith('image/') ? 'photo' : 'document',
        });
      }
    }
    setUploading(false);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
        {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
        Upload Files
        <input type="file" multiple onChange={handleUpload} className="hidden" />
      </label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {attachments.length === 0 ? <p className="col-span-full text-sm text-muted-foreground">No attachments</p> : attachments.map((a) => (
          <div key={a.id} className="rounded-md border border-border p-2">
            <p className="truncate text-xs font-medium">{a.file_name}</p>
            <p className="text-[10px] text-muted-foreground capitalize">{a.attachment_type}</p>
            <p className="text-[10px] text-muted-foreground">{format(new Date(a.created_at), 'MMM d, HH:mm')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RCATab({ rootCauses, woId, profileId, onRefresh }: { rootCauses: WorkOrderRootCause[]; woId: string; profileId?: string; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ root_cause_category: 'Hardware', root_cause: '', contributing_factor: '', corrective_action: '', preventive_action: '', rca_description: '' });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    await supabase.from('work_order_root_causes').insert({ work_order_id: woId, created_by: profileId, ...form });
    setForm({ root_cause_category: 'Hardware', root_cause: '', contributing_factor: '', corrective_action: '', preventive_action: '', rca_description: '' });
    setShowForm(false);
    setSaving(false);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
        <AlertTriangle className="h-3.5 w-3.5" /> Add Root Cause
      </button>
      {showForm && (
        <div className="space-y-3 rounded-md border border-border p-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Category</label>
            <select value={form.root_cause_category} onChange={(e) => setForm({ ...form, root_cause_category: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              {ROOT_CAUSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Root Cause</label>
            <input value={form.root_cause} onChange={(e) => setForm({ ...form, root_cause: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Contributing Factor</label>
            <input value={form.contributing_factor} onChange={(e) => setForm({ ...form, contributing_factor: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Corrective Action</label>
            <input value={form.corrective_action} onChange={(e) => setForm({ ...form, corrective_action: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Preventive Action</label>
            <input value={form.preventive_action} onChange={(e) => setForm({ ...form, preventive_action: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Description</label>
            <textarea value={form.rca_description} onChange={(e) => setForm({ ...form, rca_description: e.target.value })} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <button onClick={submit} disabled={saving} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save RCA
          </button>
        </div>
      )}
      <div className="space-y-2">
        {rootCauses.length === 0 ? <p className="text-sm text-muted-foreground">No root cause analysis recorded</p> : rootCauses.map((r) => (
          <div key={r.id} className="rounded-md border border-border p-3">
            <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">{r.root_cause_category}</span>
            {r.root_cause && <p className="mt-1 text-sm font-medium">{r.root_cause}</p>}
            {r.rca_description && <p className="text-xs text-muted-foreground mt-1">{r.rca_description}</p>}
            {r.corrective_action && <p className="text-xs text-muted-foreground mt-1">Corrective: {r.corrective_action}</p>}
            {r.preventive_action && <p className="text-xs text-muted-foreground">Preventive: {r.preventive_action}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function ValidationTab({ signatures, woId, onRefresh }: { signatures: CustomerSignature[]; woId: string; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ representative_name: '', company: '', position: '', phone: '', comment: '', accepted: true, rejection_reason: '' });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    await supabase.from('customer_signatures').insert({ work_order_id: woId, ...form });
    setForm({ representative_name: '', company: '', position: '', phone: '', comment: '', accepted: true, rejection_reason: '' });
    setShowForm(false);
    setSaving(false);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
        <ClipboardCheck className="h-3.5 w-3.5" /> Add Validation
      </button>
      {showForm && (
        <div className="space-y-3 rounded-md border border-border p-3">
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Representative Name" value={form.representative_name} onChange={(e) => setForm({ ...form, representative_name: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <input placeholder="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <div className="flex gap-3">
            <label className="flex items-center gap-1.5 text-sm">
              <input type="radio" checked={form.accepted} onChange={() => setForm({ ...form, accepted: true })} /> Accept
            </label>
            <label className="flex items-center gap-1.5 text-sm">
              <input type="radio" checked={!form.accepted} onChange={() => setForm({ ...form, accepted: false })} /> Reject
            </label>
          </div>
          {!form.accepted && (
            <input placeholder="Rejection Reason" value={form.rejection_reason} onChange={(e) => setForm({ ...form, rejection_reason: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          )}
          <textarea placeholder="Comment" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <button onClick={submit} disabled={saving || !form.representative_name} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save Validation
          </button>
        </div>
      )}
      <div className="space-y-2">
        {signatures.length === 0 ? <p className="text-sm text-muted-foreground">No customer validation recorded</p> : signatures.map((s) => (
          <div key={s.id} className="rounded-md border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{s.representative_name}</span>
              {s.accepted ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
            </div>
            {s.company && <p className="text-xs text-muted-foreground">{s.company} — {s.position}</p>}
            {s.comment && <p className="text-xs text-muted-foreground mt-1">{s.comment}</p>}
            {!s.accepted && s.rejection_reason && <p className="text-xs text-red-600 mt-1">Reason: {s.rejection_reason}</p>}
            <p className="text-[10px] text-muted-foreground mt-1">{format(new Date(s.signed_at), 'MMM d, HH:mm')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
