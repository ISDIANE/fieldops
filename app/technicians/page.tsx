'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { Technician, Profile, WorkOrder } from '@/lib/types';
import { Search, Loader2, Users, MapPin, Wrench, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function TechniciansPage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      const [t, w] = await Promise.all([
        supabase.from('technicians').select('*, profile:profiles(*)').order('employee_code'),
        supabase.from('work_orders').select('*').in('status', ['ASSIGNED', 'DISPATCHED', 'ACKNOWLEDGED', 'TRAVELING', 'ARRIVED_ON_SITE', 'DIAGNOSING', 'WORK_IN_PROGRESS', 'TESTING']),
      ]);
      setTechnicians(t.data as Technician[] || []);
      setWorkOrders(w.data as WorkOrder[] || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = technicians.filter((t) =>
    t.profile?.first_name?.toLowerCase().includes(search.toLowerCase()) ||
    t.profile?.last_name?.toLowerCase().includes(search.toLowerCase()) ||
    t.employee_code?.toLowerCase().includes(search.toLowerCase()) ||
    t.specialization?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColors: Record<string, string> = {
    available: 'bg-green-100 text-green-700',
    on_site: 'bg-blue-100 text-blue-700',
    traveling: 'bg-cyan-100 text-cyan-700',
    off_duty: 'bg-slate-100 text-slate-700',
    busy: 'bg-orange-100 text-orange-700',
  };

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Technicians</h1>
        <p className="text-sm text-muted-foreground">{filtered.length} field engineers</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input placeholder="Search technicians..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => {
            const activeWOs = workOrders.filter((w) => w.assigned_technician_id === t.id);
            return (
              <div key={t.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {t.profile?.first_name?.[0]}{t.profile?.last_name?.[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">{t.profile?.first_name} {t.profile?.last_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{t.employee_code || '—'}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${statusColors[t.current_status] || 'bg-slate-100 text-slate-700'}`}>{t.current_status.replace(/_/g, ' ')}</span>
                </div>
                <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                  {t.specialization && <p>Specialization: {t.specialization}</p>}
                  {t.certification_level && <p>Certification: {t.certification_level}</p>}
                  {t.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {t.skills.slice(0, 4).map((s) => <span key={s} className="rounded bg-muted px-1.5 py-0.5 text-[9px]">{s}</span>)}
                    </div>
                  )}
                  {t.last_gps_update && (
                    <p className="flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" /> Last GPS: {formatDistanceToNow(new Date(t.last_gps_update), { addSuffix: true })}</p>
                  )}
                  <p className="flex items-center gap-1"><Wrench className="h-3 w-3" /> Active WOs: {activeWOs.length}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
