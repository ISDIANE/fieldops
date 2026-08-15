'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { WorkOrder, Profile, RoleName } from '@/lib/types';
import { StatusBadge, PriorityBadge, SLAStatusBadge } from '@/components/shared/badges';
import { formatTimeRemaining, formatDuration, WORK_TYPES } from '@/lib/constants';
import Link from 'next/link';
import {
  AlertTriangle, Clock, CheckCircle2, Activity, Users, Zap,
  TrendingDown, Timer, ArrowRight, Radio, MapPin, Wrench,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <DashboardContent />
      </AppShell>
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { profile } = useAuth();
  const roleName = (profile?.role as any)?.name as RoleName | undefined;
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOpen: 0,
    critical: 0,
    highPriority: 0,
    assigned: 0,
    inProgress: 0,
    slaAtRisk: 0,
    slaBreached: 0,
    completedToday: 0,
    avgMTTR: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from('work_orders')
        .select('*, customer:customers(*), site:sites(*), assigned_technician:technicians(*)')
        .order('created_at', { ascending: false })
        .limit(100);

      const wos = (data as WorkOrder[]) || [];
      setWorkOrders(wos);

      const open = wos.filter((w) => !['CLOSED', 'CANCELLED'].includes(w.status));
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      setStats({
        totalOpen: open.length,
        critical: open.filter((w) => w.priority === 'P1').length,
        highPriority: open.filter((w) => w.priority === 'P2').length,
        assigned: open.filter((w) => ['ASSIGNED', 'DISPATCHED'].includes(w.status)).length,
        inProgress: open.filter((w) => ['ACKNOWLEDGED', 'TRAVELING', 'ARRIVED_ON_SITE', 'DIAGNOSING', 'WORK_IN_PROGRESS', 'TESTING'].includes(w.status)).length,
        slaAtRisk: open.filter((w) => w.sla_status === 'at_risk').length,
        slaBreached: open.filter((w) => w.sla_status === 'breached').length,
        completedToday: wos.filter((w) => w.completed_at && new Date(w.completed_at) >= today).length,
        avgMTTR: Math.round(
          wos.filter((w) => w.resolution_time_minutes !== null)
            .reduce((sum, w, _, arr) => sum + (w.resolution_time_minutes || 0) / arr.length, 0)
        ),
      });

      setLoading(false);
    };
    fetchData();
  }, []);

  const kpiCards = [
    { label: 'Total Open', value: stats.totalOpen, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Critical (P1)', value: stats.critical, icon: Zap, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'High Priority', value: stats.highPriority, icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Assigned', value: stats.assigned, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'In Progress', value: stats.inProgress, icon: Wrench, color: 'text-teal-600', bg: 'bg-teal-50' },
    { label: 'SLA At Risk', value: stats.slaAtRisk, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'SLA Breached', value: stats.slaBreached, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Completed Today', value: stats.completedToday, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Avg MTTR', value: formatDuration(stats.avgMTTR), icon: Timer, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const statusData = workOrders.reduce((acc, wo) => {
    const existing = acc.find((a) => a.name === wo.status);
    if (existing) existing.value++;
    else acc.push({ name: wo.status, value: 1 });
    return acc;
  }, [] as { name: string; value: number }[]);

  const priorityData = ['P1', 'P2', 'P3', 'P4'].map((p) => ({
    name: p,
    count: workOrders.filter((w) => w.priority === p).length,
  }));

  const recentOrders = workOrders.slice(0, 8);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Operations Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back, {profile?.first_name}. Here's the current operational overview.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-border bg-card p-3 transition-shadow hover:shadow-sm"
          >
            <div className="flex items-center gap-2">
              <div className={cn('flex h-8 w-8 items-center justify-center rounded-md', kpi.bg)}>
                <kpi.icon className={cn('h-4 w-4', kpi.color)} />
              </div>
            </div>
            <p className="mt-2 text-xl font-bold tabular-nums">{kpi.value}</p>
            <p className="text-[11px] text-muted-foreground leading-tight">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-semibold">Work Orders by Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-45} textAnchor="end" height={60} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-semibold">Work Orders by Priority</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {priorityData.map((entry, idx) => {
                  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e'];
                  return <Cell key={idx} fill={colors[idx]} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Work Orders */}
      <div className="rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h3 className="text-sm font-semibold">Recent Work Orders</h3>
          <Link href="/work-orders" className="flex items-center gap-1 text-xs text-primary hover:underline">
            View All <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="divide-y divide-border">
          {recentOrders.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No work orders yet</p>
          ) : (
            recentOrders.map((wo) => (
              <Link
                key={wo.id}
                href={`/work-orders/${wo.id}`}
                className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex flex-col items-center gap-1">
                  <PriorityBadge priority={wo.priority} size="xs" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold">{wo.wo_number}</span>
                    <StatusBadge status={wo.status} size="xs" />
                    <SLAStatusBadge status={wo.sla_status} size="xs" />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {wo.customer?.organization_name || '—'} / {wo.site?.site_name || '—'}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-medium">{formatTimeRemaining(wo.sla_deadline)}</p>
                  <p className="text-[10px] text-muted-foreground">SLA remaining</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
