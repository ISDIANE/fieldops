'use client';

import { useEffect, useState, useMemo } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { WorkOrder, WorkOrderStatus, Priority, Customer, Site } from '@/lib/types';
import { StatusBadge, PriorityBadge, SLAStatusBadge } from '@/components/shared/badges';
import { WORK_ORDER_STATUSES, PRIORITIES, WORK_TYPES, formatTimeRemaining } from '@/lib/constants';
import Link from 'next/link';
import { Plus, Filter, Search, ChevronDown, ChevronUp, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function WorkOrdersPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <WorkOrdersContent />
      </AppShell>
    </ProtectedRoute>
  );
}

function WorkOrdersContent() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [sortField, setSortField] = useState<'created_at' | 'priority' | 'sla_deadline' | 'wo_number'>('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('work_orders')
        .select('*, customer:customers(*), site:sites(*), assigned_technician:technicians(*)')
        .order('created_at', { ascending: false })
        .limit(200);
      setWorkOrders((data as WorkOrder[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = useMemo(() => {
    let result = workOrders;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((w) =>
        w.wo_number.toLowerCase().includes(q) ||
        w.incident_number?.toLowerCase().includes(q) ||
        w.alarm_id?.toLowerCase().includes(q) ||
        w.customer?.organization_name?.toLowerCase().includes(q) ||
        w.site?.site_name?.toLowerCase().includes(q) ||
        w.problem_description?.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') result = result.filter((w) => w.status === statusFilter);
    if (priorityFilter !== 'all') result = result.filter((w) => w.priority === priorityFilter);
    if (typeFilter !== 'all') result = result.filter((w) => w.work_type === typeFilter);

    const priorityOrder = { P1: 0, P2: 1, P3: 2, P4: 3 };
    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'priority') {
        cmp = priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (sortField === 'sla_deadline') {
        cmp = (a.sla_deadline || '').localeCompare(b.sla_deadline || '');
      } else {
        cmp = (a[sortField] || '').localeCompare(b[sortField] || '');
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [workOrders, search, statusFilter, priorityFilter, typeFilter, sortField, sortDir]);

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const activeFilters = [statusFilter !== 'all', priorityFilter !== 'all', typeFilter !== 'all'].filter(Boolean).length;

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Work Orders</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} orders found</p>
        </div>
        <Link
          href="/work-orders/new"
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New WO
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by WO #, incident, alarm, customer, site..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium',
              activeFilters > 0 ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground'
            )}
          >
            <Filter className="h-4 w-4" /> Filter
            {activeFilters > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-3 animate-fade-in">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="all">All Statuses</option>
                {WORK_ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Priority</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="all">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Work Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="all">All Types</option>
                {WORK_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            {activeFilters > 0 && (
              <button
                onClick={() => { setStatusFilter('all'); setPriorityFilter('all'); setTypeFilter('all'); }}
                className="flex items-center gap-1 text-xs text-destructive hover:underline"
              >
                <X className="h-3 w-3" /> Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <p className="text-sm text-muted-foreground">No work orders found. Create one to get started.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-lg border border-border lg:block">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="cursor-pointer px-3 py-2.5 text-left font-medium text-muted-foreground" onClick={() => toggleSort('wo_number')}>
                    <span className="flex items-center gap-1">WO # {sortField === 'wo_number' && (sortDir === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}</span>
                  </th>
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Priority</th>
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Customer / Site</th>
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Type</th>
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Technician</th>
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">SLA</th>
                  <th className="cursor-pointer px-3 py-2.5 text-left font-medium text-muted-foreground" onClick={() => toggleSort('created_at')}>
                    <span className="flex items-center gap-1">Created {sortField === 'created_at' && (sortDir === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((wo) => (
                  <tr key={wo.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-3 py-2.5">
                      <Link href={`/work-orders/${wo.id}`} className="font-mono text-xs font-semibold hover:text-primary">
                        {wo.wo_number}
                      </Link>
                      {wo.incident_number && (
                        <p className="text-[10px] text-muted-foreground">INC: {wo.incident_number}</p>
                      )}
                    </td>
                    <td className="px-3 py-2.5"><PriorityBadge priority={wo.priority} size="xs" /></td>
                    <td className="px-3 py-2.5">
                      <p className="text-xs font-medium">{wo.customer?.organization_name || '—'}</p>
                      <p className="text-[10px] text-muted-foreground">{wo.site?.site_name || '—'}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs capitalize">{wo.work_type.replace(/_/g, ' ')}</td>
                    <td className="px-3 py-2.5 text-xs">
                      {wo.assigned_technician?.profile_id ? (
                        <span>Tech assigned</span>
                      ) : (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5"><StatusBadge status={wo.status} size="xs" /></td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <SLAStatusBadge status={wo.sla_status} size="xs" />
                        <span className="text-[10px] text-muted-foreground">{formatTimeRemaining(wo.sla_deadline)}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">
                      {new Date(wo.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-2 lg:hidden">
            {filtered.map((wo) => (
              <Link
                key={wo.id}
                href={`/work-orders/${wo.id}`}
                className="block rounded-lg border border-border bg-card p-3 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold">{wo.wo_number}</span>
                  <PriorityBadge priority={wo.priority} size="xs" />
                </div>
                <p className="mt-1 text-sm font-medium">{wo.site?.site_name || '—'}</p>
                <p className="text-xs text-muted-foreground">{wo.customer?.organization_name || '—'}</p>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge status={wo.status} size="xs" />
                  <SLAStatusBadge status={wo.sla_status} size="xs" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                  <span className="capitalize">{wo.work_type.replace(/_/g, ' ')}</span>
                  <span>SLA: {formatTimeRemaining(wo.sla_deadline)}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
