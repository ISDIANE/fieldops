'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { Site, Customer } from '@/lib/types';
import { Plus, Search, Loader2, MapPin, Building2, Navigation } from 'lucide-react';
import { format } from 'date-fns';

export default function SitesPage() {
  return (
    <ProtectedRoute><AppShell><SitesContent /></AppShell></ProtectedRoute>
  );
}

function SitesContent() {
  const [sites, setSites] = useState<Site[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const [s, c] = await Promise.all([
        supabase.from('sites').select('*, customer:customers(*)').order('site_name'),
        supabase.from('customers').select('*').order('organization_name'),
      ]);
      setSites(s.data as Site[] || []);
      setCustomers(c.data as Customer[] || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = sites.filter((s) =>
    s.site_name.toLowerCase().includes(search.toLowerCase()) ||
    s.site_code.toLowerCase().includes(search.toLowerCase()) ||
    s.region?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sites</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} sites registered</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Register
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input placeholder="Search sites..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
      </div>

      {showForm && <SiteForm customers={customers} onSaved={() => { setShowForm(false); window.location.reload(); }} />}

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <div key={s.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{s.site_name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{s.site_code}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  s.site_criticality === 'critical' ? 'bg-red-100 text-red-700' :
                  s.site_criticality === 'high' ? 'bg-orange-100 text-orange-700' :
                  'bg-blue-100 text-blue-700'
                }`}>{s.site_criticality}</span>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {s.city || '—'}, {s.region || '—'}</p>
                <p>Customer: {s.customer?.organization_name || '—'}</p>
                {s.latitude && s.longitude && (
                  <a href={`https://www.openstreetmap.org/?mlat=${s.latitude}&mlon=${s.longitude}&zoom=17`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                    <Navigation className="h-3 w-3" /> View on Map
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SiteForm({ customers, onSaved }: { customers: Customer[]; onSaved: () => void }) {
  const [form, setForm] = useState({ site_code: '', site_name: '', customer_id: '', site_type: 'base_station', region: '', city: '', address: '', latitude: '', longitude: '', access_instructions: '', security_contact: '', operating_hours: '', site_criticality: 'medium', sla_level: '', status: 'active' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSaving(true);
    setError(null);
    const { error } = await supabase.from('sites').insert({
      ...form,
      latitude: form.latitude ? parseFloat(form.latitude) : null,
      longitude: form.longitude ? parseFloat(form.longitude) : null,
      customer_id: form.customer_id || null,
    });
    if (error) { setError(error.message); setSaving(false); return; }
    onSaved();
  };

  const ic = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring";
  const lc = "mb-1 block text-xs font-medium text-muted-foreground";

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <h3 className="text-sm font-semibold">Register Site</h3>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lc}>Site Code</label><input className={ic} value={form.site_code} onChange={(e) => setForm({ ...form, site_code: e.target.value })} /></div>
        <div><label className={lc}>Site Name</label><input className={ic} value={form.site_name} onChange={(e) => setForm({ ...form, site_name: e.target.value })} /></div>
        <div><label className={lc}>Customer</label><select className={ic} value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}><option value="">Select...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.organization_name}</option>)}</select></div>
        <div><label className={lc}>Site Type</label><select className={ic} value={form.site_type} onChange={(e) => setForm({ ...form, site_type: e.target.value })}><option value="base_station">Base Station</option><option value="data_center">Data Center</option><option value="transmission">Transmission</option><option value="core">Core</option><option value="access">Access</option></select></div>
        <div><label className={lc}>Region</label><input className={ic} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></div>
        <div><label className={lc}>City</label><input className={ic} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
        <div><label className={lc}>Latitude</label><input className={ic} value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} /></div>
        <div><label className={lc}>Longitude</label><input className={ic} value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} /></div>
        <div><label className={lc}>Criticality</label><select className={ic} value={form.site_criticality} onChange={(e) => setForm({ ...form, site_criticality: e.target.value })}><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
        <div><label className={lc}>SLA Level</label><input className={ic} value={form.sla_level} onChange={(e) => setForm({ ...form, sla_level: e.target.value })} /></div>
        <div><label className={lc}>Security Contact</label><input className={ic} value={form.security_contact} onChange={(e) => setForm({ ...form, security_contact: e.target.value })} /></div>
        <div><label className={lc}>Operating Hours</label><input className={ic} value={form.operating_hours} onChange={(e) => setForm({ ...form, operating_hours: e.target.value })} /></div>
      </div>
      <div><label className={lc}>Address</label><input className={ic} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
      <div><label className={lc}>Access Instructions</label><textarea className={ic} rows={2} value={form.access_instructions} onChange={(e) => setForm({ ...form, access_instructions: e.target.value })} /></div>
      <button onClick={submit} disabled={saving || !form.site_code || !form.site_name} className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Register Site
      </button>
    </div>
  );
}
