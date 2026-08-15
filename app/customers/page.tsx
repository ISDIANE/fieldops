'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { Customer } from '@/lib/types';
import { Plus, Search, Loader2, Building2, Phone, Mail, MapPin, FileText } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

export default function CustomersPage() {
  return (
    <ProtectedRoute><AppShell><CustomersContent /></AppShell></ProtectedRoute>
  );
}

function CustomersContent() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('customers').select('*').order('organization_name');
      setCustomers(data as Customer[] || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = customers.filter((c) =>
    c.organization_name.toLowerCase().includes(search.toLowerCase()) ||
    c.customer_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} organizations</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Register
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
      </div>

      {showForm && <CustomerForm onSaved={() => { setShowForm(false); window.location.reload(); }} />}

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <div key={c.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{c.organization_name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{c.customer_code}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.status}</span>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                {c.region && <p className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {c.city}, {c.region}</p>}
                {c.account_manager && <p>Account Manager: {c.account_manager}</p>}
                {c.service_level && <p>Service Level: {c.service_level}</p>}
              </div>
              <p className="mt-2 text-[10px] text-muted-foreground">Registered: {format(new Date(c.created_at), 'MMM d, yyyy')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomerForm({ onSaved }: { onSaved: () => void }) {
  const [form, setForm] = useState({ customer_code: '', organization_name: '', customer_type: 'enterprise', country: '', region: '', city: '', address: '', account_manager: '', contract_reference: '', service_level: '', status: 'active', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSaving(true);
    setError(null);
    const { error } = await supabase.from('customers').insert(form);
    if (error) setError(error.message);
    else { setSaving(false); onSaved(); return; }
    setSaving(false);
  };

  const ic = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring";
  const lc = "mb-1 block text-xs font-medium text-muted-foreground";

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <h3 className="text-sm font-semibold">Register Customer</h3>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <div><label className={lc}>Customer Code</label><input className={ic} value={form.customer_code} onChange={(e) => setForm({ ...form, customer_code: e.target.value })} /></div>
        <div><label className={lc}>Organization Name</label><input className={ic} value={form.organization_name} onChange={(e) => setForm({ ...form, organization_name: e.target.value })} /></div>
        <div><label className={lc}>Country</label><input className={ic} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
        <div><label className={lc}>Region</label><input className={ic} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></div>
        <div><label className={lc}>City</label><input className={ic} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
        <div><label className={lc}>Account Manager</label><input className={ic} value={form.account_manager} onChange={(e) => setForm({ ...form, account_manager: e.target.value })} /></div>
        <div><label className={lc}>Contract Reference</label><input className={ic} value={form.contract_reference} onChange={(e) => setForm({ ...form, contract_reference: e.target.value })} /></div>
        <div><label className={lc}>Service Level</label><input className={ic} value={form.service_level} onChange={(e) => setForm({ ...form, service_level: e.target.value })} /></div>
      </div>
      <div><label className={lc}>Address</label><input className={ic} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
      <div><label className={lc}>Notes</label><textarea className={ic} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
      <button onClick={submit} disabled={saving || !form.customer_code || !form.organization_name} className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Register Customer
      </button>
    </div>
  );
}
