'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { WorkOrder } from '@/lib/types';
import { formatDuration, ROOT_CAUSE_CATEGORIES } from '@/lib/constants';
import { Loader2, FileBarChart, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

export default function ReportsPage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    const fetch = async () => {
      const days = parseInt(dateRange);
      const since = new Date();
      since.setDate(since.getDate() - days);
      const { data } = await supabase
        .from('work_orders')
        .select('*, customer:customers(*), site:sites(*)')
        .gte('created_at', since.toISOString())
        .order('created_at', { ascending: true });
      setWorkOrders(data as WorkOrder[] || []);
      setLoading(false);
    };
    fetch();
  }, [dateRange]);

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const closed = workOrders.filter((w) => w.status === 'CLOSED');
  const mttr = closed.length > 0 ? Math.round(closed.reduce((sum, w) => sum + (w.resolution_time_minutes || 0), 0) / closed.length) : 0;
  const slaCompliant = closed.filter((w) => w.sla_status !== 'breached').length;
  const slaRate = closed.length > 0 ? Math.round((slaCompliant / closed.length) * 100) : 0;

  const byType = ['corrective', 'preventive', 'emergency', 'installation', 'inspection', 'troubleshooting', 'upgrade', 'customer_request'].map((t) => ({
    name: t.replace(/_/g, ' '),
    count: workOrders.filter((w) => w.work_type === t).length,
  })).filter((d) => d.count > 0);

  const byPriority = ['P1', 'P2', 'P3', 'P4'].map((p) => ({
    name: p, count: workOrders.filter((w) => w.priority === p).length,
  }));

  const byCustomer = workOrders.reduce((acc, w) => {
    const name = w.customer?.organization_name || 'Unknown';
    const existing = acc.find((a) => a.name === name);
    if (existing) existing.count++;
    else acc.push({ name, count: 1 });
    return acc;
  }, [] as { name: string; count: number }[]).sort((a, b) => b.count - a.count).slice(0, 8);

  const byRootCause = ROOT_CAUSE_CATEGORIES.map((c) => ({
    name: c, count: workOrders.filter((w) => w.suspected_cause?.toLowerCase().includes(c.toLowerCase())).length,
  })).filter((d) => d.count > 0);

  const dailyTrend = workOrders.reduce((acc, w) => {
    const day = new Date(w.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' });
    const existing = acc.find((a) => a.date === day);
    if (existing) existing.count++;
    else acc.push({ date: day, count: 1 });
    return acc;
  }, [] as { date: string; count: number }[]);

  const colors = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">Operational performance and SLA metrics</p>
        </div>
        <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Work Orders</p>
          <p className="mt-1 text-2xl font-bold">{workOrders.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Closed</p>
          <p className="mt-1 text-2xl font-bold">{closed.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Avg MTTR</p>
          <p className="mt-1 text-2xl font-bold">{formatDuration(mttr)}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">SLA Compliance</p>
          <p className="mt-1 text-2xl font-bold">{slaRate}%</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-semibold">Daily Incident Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dailyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: '12px' }} />
              <Line type="monotone" dataKey="count" stroke="hsl(var(--chart-1))" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-semibold">By Priority</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byPriority}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: '12px' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {byPriority.map((_, idx) => <Cell key={idx} fill={['#ef4444', '#f97316', '#eab308', '#22c55e'][idx]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-semibold">By Work Type</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={byType} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={{ fontSize: 10 }}>
                {byType.map((_, idx) => <Cell key={idx} fill={colors[idx % colors.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-semibold">By Customer (Top 8)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byCustomer} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={100} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '6px', fontSize: '12px' }} />
              <Bar dataKey="count" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
