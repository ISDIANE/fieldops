'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { Asset, Site, Customer } from '@/lib/types';
import { Plus, Search, Loader2, Wrench } from 'lucide-react';

export default function AssetsPage() {
  return (
    <ProtectedRoute><AppShell><AssetsContent /></AppShell></ProtectedRoute>
  );
}

function AssetsContent() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const [a, s] = await Promise.all([
        supabase.from('assets').select('*, site:sites(*)').order('equipment_type'),
        supabase.from('sites').select('*').order('site_name'),
      ]);
      setAssets(a.data as Asset[] || []);
      setSites(s.data as Site[] || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = assets.filter((a) =>
    a.equipment_type.toLowerCase().includes(search.toLowerCase()) ||
    a.asset_code.toLowerCase().includes(search.toLowerCase()) ||
    a.serial_number?.toLowerCase().includes(search.toLowerCase()) ||
    a.manufacturer?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Assets</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} equipment items</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Register
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input placeholder="Search assets..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
      </div>

      {showForm && <AssetForm sites={sites} onSaved={() => { setShowForm(false); window.location.reload(); }} />}

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Asset Code</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Type</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Manufacturer</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Model</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Serial #</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Site</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className="px-3 py-2.5 font-mono text-xs font-semibold">{a.asset_code}</td>
                  <td className="px-3 py-2.5">{a.equipment_type}</td>
                  <td className="px-3 py-2.5">{a.manufacturer || '—'}</td>
                  <td className="px-3 py-2.5">{a.model || '—'}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">{a.serial_number || '—'}</td>
                  <td className="px-3 py-2.5 text-xs">{a.site?.site_name || '—'}</td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      a.operational_status === 'operational' ? 'bg-green-100 text-green-700' :
                      a.operational_status === 'faulty' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>{a.operational_status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AssetForm({ sites, onSaved }: { sites: Site[]; onSaved: () => void }) {
  const [form, setForm] = useState({ asset_code: '', equipment_type: '', manufacturer: '', model: '', serial_number: '', technology: '', site_id: '', installation_date: '', warranty_expiry: '', maintenance_contract: '', operational_status: 'operational', ip_address: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSaving(true);
    setError(null);
    const { error } = await supabase.from('assets').insert({
      ...form,
      site_id: form.site_id || null,
      installation_date: form.installation_date || null,
      warranty_expiry: form.warranty_expiry || null,
    });
    if (error) { setError(error.message); setSaving(false); return; }
    onSaved();
  };

  const ic = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring";
  const lc = "mb-1 block text-xs font-medium text-muted-foreground";

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <h3 className="text-sm font-semibold">Register Asset</h3>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lc}>Asset Code</label><input className={ic} value={form.asset_code} onChange={(e) => setForm({ ...form, asset_code: e.target.value })} /></div>
        <div><label className={lc}>Equipment Type</label><input className={ic} value={form.equipment_type} onChange={(e) => setForm({ ...form, equipment_type: e.target.value })} placeholder="e.g. Radio Unit, Baseband, Router..." /></div>
        <div><label className={lc}>Manufacturer</label><input className={ic} value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} /></div>
        <div><label className={lc}>Model</label><input className={ic} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
        <div><label className={lc}>Serial Number</label><input className={ic} value={form.serial_number} onChange={(e) => setForm({ ...form, serial_number: e.target.value })} /></div>
        <div><label className={lc}>Technology</label><input className={ic} value={form.technology} onChange={(e) => setForm({ ...form, technology: e.target.value })} placeholder="e.g. 4G, 5G, Microwave..." /></div>
        <div><label className={lc}>Site</label><select className={ic} value={form.site_id} onChange={(e) => setForm({ ...form, site_id: e.target.value })}><option value="">Select...</option>{sites.map((s) => <option key={s.id} value={s.id}>{s.site_name}</option>)}</select></div>
        <div><label className={lc}>IP Address</label><input className={ic} value={form.ip_address} onChange={(e) => setForm({ ...form, ip_address: e.target.value })} /></div>
        <div><label className={lc}>Installation Date</label><input type="date" className={ic} value={form.installation_date} onChange={(e) => setForm({ ...form, installation_date: e.target.value })} /></div>
        <div><label className={lc}>Warranty Expiry</label><input type="date" className={ic} value={form.warranty_expiry} onChange={(e) => setForm({ ...form, warranty_expiry: e.target.value })} /></div>
        <div><label className={lc}>Status</label><select className={ic} value={form.operational_status} onChange={(e) => setForm({ ...form, operational_status: e.target.value })}><option value="operational">Operational</option><option value="faulty">Faulty</option><option value="maintenance">In Maintenance</option><option value="decommissioned">Decommissioned</option></select></div>
        <div><label className={lc}>Maintenance Contract</label><input className={ic} value={form.maintenance_contract} onChange={(e) => setForm({ ...form, maintenance_contract: e.target.value })} /></div>
      </div>
      <div><label className={lc}>Notes</label><textarea className={ic} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
      <button onClick={submit} disabled={saving || !form.asset_code || !form.equipment_type} className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Register Asset
      </button>
    </div>
  );
}
