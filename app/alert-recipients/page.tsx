'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { AlertRecipient, Customer, Site } from '@/lib/types';
import { NOTIFICATION_TYPES } from '@/lib/constants';
import { Plus, Search, Loader2, Bell, Phone, Mail, MessageCircle } from 'lucide-react';

export default function AlertRecipientsPage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const [recipients, setRecipients] = useState<AlertRecipient[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const [r, c, s] = await Promise.all([
        supabase.from('alert_recipients').select('*, customer:customers(*)').order('name'),
        supabase.from('customers').select('*').order('organization_name'),
        supabase.from('sites').select('*').order('site_name'),
      ]);
      setRecipients(r.data as AlertRecipient[] || []);
      setCustomers(c.data as Customer[] || []);
      setSites(s.data as Site[] || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = recipients.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.email?.toLowerCase().includes(search.toLowerCase()) ||
    r.organization?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Alert Recipients</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} recipients registered for NOC alerts</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Register
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input placeholder="Search recipients..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
      </div>

      {showForm && <RecipientForm customers={customers} sites={sites} onSaved={() => { setShowForm(false); window.location.reload(); }} />}

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <div key={r.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Bell className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{r.name}</p>
                  <p className="text-xs text-muted-foreground">{r.organization || r.customer?.organization_name || '—'}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${r.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{r.active ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                {r.phone && <p className="flex items-center gap-1"><Phone className="h-3 w-3" /> {r.phone}</p>}
                {r.email && <p className="flex items-center gap-1"><Mail className="h-3 w-3" /> {r.email}</p>}
                {r.whatsapp_number && <p className="flex items-center gap-1"><MessageCircle className="h-3 w-3" /> {r.whatsapp_number}</p>}
                <p>Channel: <span className="capitalize">{r.preferred_channel}</span></p>
                {r.notification_types.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {r.notification_types.slice(0, 3).map((t) => (
                      <span key={t} className="rounded bg-muted px-1.5 py-0.5 text-[9px]">{t.replace(/_/g, ' ')}</span>
                    ))}
                    {r.notification_types.length > 3 && <span className="text-[9px]">+{r.notification_types.length - 3} more</span>}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RecipientForm({ customers, sites, onSaved }: { customers: Customer[]; sites: Site[]; onSaved: () => void }) {
  const [form, setForm] = useState({ name: '', organization: '', customer_id: '', role: '', phone: '', email: '', whatsapp_number: '', preferred_language: 'en', preferred_channel: 'email', notification_priority: 'normal', active: true });
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleType = (type: string) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    const { error } = await supabase.from('alert_recipients').insert({
      ...form,
      customer_id: form.customer_id || null,
      notification_types: selectedTypes,
    });
    if (error) { setError(error.message); setSaving(false); return; }
    onSaved();
  };

  const ic = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring";
  const lc = "mb-1 block text-xs font-medium text-muted-foreground";

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <h3 className="text-sm font-semibold">Register Alert Recipient</h3>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lc}>Name</label><input className={ic} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className={lc}>Organization</label><input className={ic} value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} /></div>
        <div><label className={lc}>Customer</label><select className={ic} value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}><option value="">Select...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.organization_name}</option>)}</select></div>
        <div><label className={lc}>Role</label><input className={ic} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></div>
        <div><label className={lc}>Phone</label><input className={ic} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div><label className={lc}>Email</label><input className={ic} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className={lc}>WhatsApp Number</label><input className={ic} value={form.whatsapp_number} onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })} /></div>
        <div><label className={lc}>Preferred Channel</label><select className={ic} value={form.preferred_channel} onChange={(e) => setForm({ ...form, preferred_channel: e.target.value })}><option value="email">Email</option><option value="sms">SMS</option><option value="whatsapp">WhatsApp</option><option value="in_app">In-App</option></select></div>
      </div>
      <div>
        <label className={lc}>Notification Subscriptions</label>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {NOTIFICATION_TYPES.map((t) => (
            <label key={t} className="flex items-center gap-1.5 text-xs">
              <input type="checkbox" checked={selectedTypes.includes(t)} onChange={() => toggleType(t)} />
              {t.replace(/_/g, ' ')}
            </label>
          ))}
        </div>
      </div>
      <button onClick={submit} disabled={saving || !form.name} className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Register Recipient
      </button>
    </div>
  );
}
