'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { WorkOrder } from '@/lib/types';
import { StatusBadge, PriorityBadge, SLAStatusBadge } from '@/components/shared/badges';
import { formatTimeRemaining } from '@/lib/constants';
import Link from 'next/link';
import { Radio, AlertTriangle, Clock, Loader2, ArrowRight, Zap } from 'lucide-react';

export default function NOCPage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('work_orders')
        .select('*, customer:customers(*), site:sites(*), assigned_technician:technicians(*, profile:profiles(*))')
        .not('status', 'in', '("CLOSED","CANCELLED")')
        .order('priority', { ascending: true })
        .order('created_at', { ascending: false });
      setWorkOrders(data as WorkOrder[] || []);
      setLoading(false);
    };
    fetch();
    const channel = supabase.channel('noc-wos').on('postgres_changes', { event: '*', schema: 'public', table: 'work_orders' }, fetch).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const critical = workOrders.filter((w) => w.priority === 'P1');
  const unassigned = workOrders.filter((w) => !w.assigned_technician_id);
  const slaBreached = workOrders.filter((w) => w.sla_status === 'breached');
  const slaAtRisk = workOrders.filter((w) => w.sla_status === 'at_risk');
  const inProgress = workOrders.filter((w) => ['ACKNOWLEDGED', 'TRAVELING', 'ARRIVED_ON_SITE', 'DIAGNOSING', 'WORK_IN_PROGRESS', 'TESTING'].includes(w.status));

  const cards = [
    { label: 'Critical (P1)', value: critical.length, icon: Zap, color: 'text-red-600 bg-red-50', items: critical },
    { label: 'Unassigned', value: unassigned.length, icon: AlertTriangle, color: 'text-orange-600 bg-orange-50', items: unassigned },
    { label: 'SLA Breached', value: slaBreached.length, icon: AlertTriangle, color: 'text-red-600 bg-red-50', items: slaBreached },
    { label: 'SLA At Risk', value: slaAtRisk.length, icon: Clock, color: 'text-amber-600 bg-amber-50', items: slaAtRisk },
    { label: 'In Progress', value: inProgress.length, icon: Radio, color: 'text-teal-600 bg-teal-50', items: inProgress },
    { label: 'Total Open', value: workOrders.length, icon: Radio, color: 'text-blue-600 bg-blue-50', items: workOrders },
  ];

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">NOC Operations Console</h1>
        <p className="text-sm text-muted-foreground">Real-time monitoring of active incidents and work orders</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-border bg-card p-3">
            <div className={`flex h-8 w-8 items-center justify-center rounded-md ${c.color}`}>
              <c.icon className="h-4 w-4" />
            </div>
            <p className="mt-2 text-xl font-bold tabular-nums">{c.value}</p>
            <p className="text-[11px] text-muted-foreground">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="border-b border-border p-4">
          <h3 className="text-sm font-semibold">Active Work Orders</h3>
        </div>
        <div className="divide-y divide-border max-h-[600px] overflow-y-auto scrollbar-thin">
          {workOrders.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No active work orders</p>
          ) : (
            workOrders.map((wo) => (
              <Link key={wo.id} href={`/work-orders/${wo.id}`} className="flex items-center gap-3 p-3 hover:bg-muted/30 transition-colors">
                <PriorityBadge priority={wo.priority} size="xs" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold">{wo.wo_number}</span>
                    <StatusBadge status={wo.status} size="xs" />
                    <SLAStatusBadge status={wo.sla_status} size="xs" />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {wo.customer?.organization_name} / {wo.site?.site_name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium">{formatTimeRemaining(wo.sla_deadline)}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {wo.assigned_technician?.profile ? `${wo.assigned_technician.profile.first_name} ${wo.assigned_technician.profile.last_name}` : 'Unassigned'}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
