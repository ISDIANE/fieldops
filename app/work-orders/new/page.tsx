'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { useAuth } from '@/lib/auth-context';
import { Customer, Site, Asset, SLAPolicy, Technician, Team } from '@/lib/types';
import { PRIORITIES, SEVERITIES, WORK_TYPES } from '@/lib/constants';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

export default function NewWorkOrderPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <NewWorkOrderContent />
      </AppShell>
    </ProtectedRoute>
  );
}

function NewWorkOrderContent() {
  const { profile } = useAuth();
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [slaPolicies, setSlaPolicies] = useState<SLAPolicy[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    incident_number: '',
    alarm_id: '',
    customer_id: '',
    site_id: '',
    asset_id: '',
    work_type: 'corrective',
    category: '',
    subcategory: '',
    priority: 'P3',
    severity: 'minor',
    problem_description: '',
    alarm_description: '',
    impact: '',
    affected_services_count: '',
    suspected_cause: '',
    initial_diagnosis: '',
    sla_policy_id: '',
    team_id: '',
    assigned_technician_id: '',
    secondary_technician_id: '',
  });

  useEffect(() => {
    const fetchAll = async () => {
      const [cust, sit, ast, sla, tech, tm] = await Promise.all([
        supabase.from('customers').select('*').order('organization_name'),
        supabase.from('sites').select('*').order('site_name'),
        supabase.from('assets').select('*').order('equipment_type'),
        supabase.from('sla_policies').select('*').eq('active', true).order('priority'),
        supabase.from('technicians').select('*, profile:profiles(*)').order('employee_code'),
        supabase.from('teams').select('*').order('team_name'),
      ]);
      setCustomers(cust.data || []);
      setSites(sit.data || []);
      setAssets(ast.data || []);
      setSlaPolicies(sla.data || []);
      setTechnicians(tech.data || []);
      setTeams(tm.data || []);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const filteredSites = form.customer_id ? sites.filter((s) => s.customer_id === form.customer_id) : sites;
  const filteredAssets = form.site_id ? assets.filter((a) => a.site_id === form.site_id) : assets;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const woNum = `WO-${format(new Date(), 'yyyyMMddHHmmss')}`;
    const now = new Date();

    let slaDeadline: string | null = null;
    let responseDeadline: string | null = null;
    let arrivalDeadline: string | null = null;

    if (form.sla_policy_id) {
      const policy = slaPolicies.find((p) => p.id === form.sla_policy_id);
      if (policy) {
        const sla = new Date(now.getTime() + policy.resolution_time_minutes * 60000);
        const resp = new Date(now.getTime() + policy.response_time_minutes * 60000);
        const arr = new Date(now.getTime() + policy.arrival_time_minutes * 60000);
        slaDeadline = sla.toISOString();
        responseDeadline = resp.toISOString();
        arrivalDeadline = arr.toISOString();
      }
    }

    const { data, error: insertError } = await supabase.from('work_orders').insert({
      wo_number: woNum,
      incident_number: form.incident_number || null,
      alarm_id: form.alarm_id || null,
      customer_id: form.customer_id || null,
      site_id: form.site_id || null,
      asset_id: form.asset_id || null,
      work_type: form.work_type,
      category: form.category || null,
      subcategory: form.subcategory || null,
      priority: form.priority,
      severity: form.severity,
      problem_description: form.problem_description || null,
      alarm_description: form.alarm_description || null,
      impact: form.impact || null,
      affected_services_count: form.affected_services_count ? parseInt(form.affected_services_count) : null,
      suspected_cause: form.suspected_cause || null,
      initial_diagnosis: form.initial_diagnosis || null,
      sla_policy_id: form.sla_policy_id || null,
      sla_deadline: slaDeadline,
      response_deadline: responseDeadline,
      arrival_deadline: arrivalDeadline,
      status: 'NEW',
      team_id: form.team_id || null,
      assigned_technician_id: form.assigned_technician_id || null,
      secondary_technician_id: form.secondary_technician_id || null,
      created_by: profile?.id || null,
    }).select().single();

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    if (data) {
      await supabase.from('work_order_status_history').insert({
        work_order_id: data.id,
        previous_status: null,
        new_status: 'NEW',
        changed_by: profile?.id || null,
        comment: 'Work order created',
      });
      router.push(`/work-orders/${data.id}`);
    } else {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring";
  const labelClass = "mb-1.5 block text-xs font-medium text-muted-foreground";

  return (
    <div className="space-y-4 p-4 lg:p-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/work-orders" className="rounded-md p-1.5 text-muted-foreground hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create Work Order</h1>
          <p className="text-sm text-muted-foreground">Register a new work order from an alarm or customer request</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Identification */}
        <section className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-semibold">Identification</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Incident Number</label>
              <input className={inputClass} value={form.incident_number} onChange={(e) => setForm({ ...form, incident_number: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Alarm ID</label>
              <input className={inputClass} value={form.alarm_id} onChange={(e) => setForm({ ...form, alarm_id: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Customer</label>
              <select className={inputClass} value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value, site_id: '', asset_id: '' })}>
                <option value="">Select customer...</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.organization_name} ({c.customer_code})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Site</label>
              <select className={inputClass} value={form.site_id} onChange={(e) => setForm({ ...form, site_id: e.target.value, asset_id: '' })}>
                <option value="">Select site...</option>
                {filteredSites.map((s) => <option key={s.id} value={s.id}>{s.site_name} ({s.site_code})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Asset</label>
              <select className={inputClass} value={form.asset_id} onChange={(e) => setForm({ ...form, asset_id: e.target.value })}>
                <option value="">Select asset...</option>
                {filteredAssets.map((a) => <option key={a.id} value={a.id}>{a.equipment_type} — {a.asset_code}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Work Type</label>
              <select className={inputClass} value={form.work_type} onChange={(e) => setForm({ ...form, work_type: e.target.value })}>
                {WORK_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Subcategory</label>
              <input className={inputClass} value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} />
            </div>
          </div>
        </section>

        {/* Classification */}
        <section className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-semibold">Classification</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Priority</label>
              <select className={inputClass} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Severity</label>
              <select className={inputClass} value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                {SEVERITIES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>SLA Policy</label>
              <select className={inputClass} value={form.sla_policy_id} onChange={(e) => setForm({ ...form, sla_policy_id: e.target.value })}>
                <option value="">Select SLA policy...</option>
                {slaPolicies.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.priority} — {p.resolution_time_minutes}min)</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* Incident Info */}
        <section className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-semibold">Incident Information</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className={labelClass}>Problem Description</label>
              <textarea className={inputClass} rows={3} value={form.problem_description} onChange={(e) => setForm({ ...form, problem_description: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Alarm Description</label>
              <textarea className={inputClass} rows={2} value={form.alarm_description} onChange={(e) => setForm({ ...form, alarm_description: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Impact</label>
                <input className={inputClass} value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value })} />
              </div>
              <div>
                <label className={labelClass}>Affected Services Count</label>
                <input type="number" className={inputClass} value={form.affected_services_count} onChange={(e) => setForm({ ...form, affected_services_count: e.target.value })} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Suspected Cause</label>
              <input className={inputClass} value={form.suspected_cause} onChange={(e) => setForm({ ...form, suspected_cause: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Initial Diagnosis</label>
              <textarea className={inputClass} rows={2} value={form.initial_diagnosis} onChange={(e) => setForm({ ...form, initial_diagnosis: e.target.value })} />
            </div>
          </div>
        </section>

        {/* Assignment */}
        <section className="rounded-lg border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-semibold">Assignment</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Team</label>
              <select className={inputClass} value={form.team_id} onChange={(e) => setForm({ ...form, team_id: e.target.value })}>
                <option value="">Select team...</option>
                {teams.map((t) => <option key={t.id} value={t.id}>{t.team_name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Technician</label>
              <select className={inputClass} value={form.assigned_technician_id} onChange={(e) => setForm({ ...form, assigned_technician_id: e.target.value })}>
                <option value="">Select technician...</option>
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.profile?.first_name} {t.profile?.last_name} {t.employee_code ? `(${t.employee_code})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Secondary Technician</label>
              <select className={inputClass} value={form.secondary_technician_id} onChange={(e) => setForm({ ...form, secondary_technician_id: e.target.value })}>
                <option value="">Select secondary technician...</option>
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.profile?.first_name} {t.profile?.last_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Link href="/work-orders" className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Create Work Order
          </button>
        </div>
      </form>
    </div>
  );
}
