'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { Site, WorkOrder, Technician } from '@/lib/types';
import { Loader2, MapPin, Radio, AlertTriangle, Navigation } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function MapPage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const [sites, setSites] = useState<Site[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);

  useEffect(() => {
    const fetch = async () => {
      const [s, w, t] = await Promise.all([
        supabase.from('sites').select('*, customer:customers(*)').not('latitude', 'is', null),
        supabase.from('work_orders').select('*, site:sites(*)').in('status', ['NEW', 'ASSIGNED', 'DISPATCHED', 'ACKNOWLEDGED', 'TRAVELING', 'ARRIVED_ON_SITE', 'DIAGNOSING', 'WORK_IN_PROGRESS', 'TESTING']),
        supabase.from('technicians').select('*, profile:profiles(*)').not('current_latitude', 'is', null),
      ]);
      setSites(s.data as Site[] || []);
      setWorkOrders(w.data as WorkOrder[] || []);
      setTechnicians(t.data as Technician[] || []);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const sitesWithCoords = sites.filter((s) => s.latitude && s.longitude);
  const techsWithCoords = technicians.filter((t) => t.current_latitude && t.current_longitude);

  const minLat = sitesWithCoords.length > 0 ? Math.min(...sitesWithCoords.map((s) => s.latitude!)) - 0.1 : 0;
  const maxLat = sitesWithCoords.length > 0 ? Math.max(...sitesWithCoords.map((s) => s.latitude!)) + 0.1 : 1;
  const minLng = sitesWithCoords.length > 0 ? Math.min(...sitesWithCoords.map((s) => s.longitude!)) - 0.1 : 0;
  const maxLng = sitesWithCoords.length > 0 ? Math.max(...sitesWithCoords.map((s) => s.longitude!)) + 0.1 : 1;

  const projectX = (lng: number) => ((lng - minLng) / (maxLng - minLng || 1)) * 100;
  const projectY = (lat: number) => 100 - ((lat - minLat) / (maxLat - minLat || 1)) * 100;

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Live Operations Map</h1>
        <p className="text-sm text-muted-foreground">{sitesWithCoords.length} sites with GPS coordinates</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative aspect-square sm:aspect-video rounded-lg border border-border bg-card overflow-hidden">
            {sitesWithCoords.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <MapPin className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No sites with GPS coordinates registered yet.</p>
                  <p className="text-xs text-muted-foreground mt-1">Add latitude/longitude to sites to see them on the map.</p>
                </div>
              </div>
            ) : (
              <div className="relative h-full w-full" style={{ background: 'linear-gradient(135deg, hsl(var(--muted)) 0%, hsl(var(--card)) 100%)' }}>
                <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                  <defs>
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5" opacity="0.3" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>

                {sitesWithCoords.map((site) => {
                  const siteWOs = workOrders.filter((w) => w.site_id === site.id);
                  const hasCritical = siteWOs.some((w) => w.priority === 'P1');
                  const hasBreached = siteWOs.some((w) => w.sla_status === 'breached');
                  const color = hasCritical || hasBreached ? 'bg-red-500' : siteWOs.length > 0 ? 'bg-amber-500' : 'bg-green-500';
                  return (
                    <button
                      key={site.id}
                      onClick={() => setSelectedSite(site)}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group"
                      style={{ left: `${projectX(site.longitude!)}%`, top: `${projectY(site.latitude!)}%` }}
                    >
                      <div className={cn('relative h-4 w-4 rounded-full ring-2 ring-card transition-transform group-hover:scale-150', color)}>
                        {siteWOs.length > 0 && (
                          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[8px] font-bold text-background">
                            {siteWOs.length}
                          </span>
                        )}
                      </div>
                      <div className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 text-[9px] text-background opacity-0 group-hover:opacity-100 pointer-events-none z-10">
                        {site.site_name}
                      </div>
                    </button>
                  );
                })}

                {techsWithCoords.map((tech) => (
                  <div
                    key={tech.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${projectX(tech.current_longitude!)}%`, top: `${projectY(tech.current_latitude!)}%` }}
                  >
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 ring-2 ring-card">
                      <Navigation className="h-2.5 w-2.5 text-white" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-green-500" /> No active WOs</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-amber-500" /> Active WOs</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-red-500" /> Critical/Breached</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-blue-600" /> Technician</span>
          </div>
        </div>

        <div className="space-y-3">
          {selectedSite ? (
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{selectedSite.site_name}</h3>
                <button onClick={() => setSelectedSite(null)} className="text-xs text-muted-foreground hover:text-foreground">Close</button>
              </div>
              <p className="text-xs text-muted-foreground font-mono mt-1">{selectedSite.site_code}</p>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>Customer: {selectedSite.customer?.organization_name || '—'}</p>
                <p>Region: {selectedSite.region || '—'}</p>
                <p>Criticality: <span className="capitalize">{selectedSite.site_criticality}</span></p>
                <p>Active WOs: {workOrders.filter((w) => w.site_id === selectedSite.id).length}</p>
                {selectedSite.latitude && selectedSite.longitude && (
                  <p>GPS: {selectedSite.latitude.toFixed(4)}, {selectedSite.longitude.toFixed(4)}</p>
                )}
              </div>
              <Link href={`/work-orders?site=${selectedSite.id}`} className="mt-3 block text-center rounded-md bg-primary py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                View Work Orders
              </Link>
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground text-center">Click a site marker to view details</p>
            </div>
          )}

          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-semibold mb-2">Map Summary</h3>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>Total Sites: {sitesWithCoords.length}</p>
              <p>Active Work Orders: {workOrders.length}</p>
              <p>Technicians on Map: {techsWithCoords.length}</p>
              <p>Critical Sites: {sitesWithCoords.filter((s) => workOrders.some((w) => w.site_id === s.id && w.priority === 'P1')).length}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
