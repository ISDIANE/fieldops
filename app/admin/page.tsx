'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { supabase } from '@/lib/client';
import { Profile, AuditLog, SLAPolicy, Team, Technician, NotificationTemplate } from '@/lib/types';
import { PRIORITIES } from '@/lib/constants';
import { Loader2, Settings, Shield, Users, Bell, FileText, Clock, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function AdminPage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const [tab, setTab] = useState<'users' | 'sla' | 'teams' | 'templates' | 'audit'>('users');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [slaPolicies, setSlaPolicies] = useState<SLAPolicy[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const [p, a, s, t, tm] = await Promise.all([
        supabase.from('profiles').select('*, role:roles(*)').order('first_name'),
        supabase.from('audit_logs').select('*, user:profiles(*)').order('created_at', { ascending: false }).limit(50),
        supabase.from('sla_policies').select('*').order('priority'),
        supabase.from('teams').select('*').order('team_name'),
        supabase.from('notification_templates').select('*').order('event_type'),
      ]);
      setProfiles(p.data as Profile[] || []);
      setAuditLogs(a.data as AuditLog[] || []);
      setSlaPolicies(s.data as SLAPolicy[] || []);
      setTeams(t.data as Team[] || []);
      setTemplates(tm.data as NotificationTemplate[] || []);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const tabs = [
    { id: 'users' as const, label: 'Users', icon: Users },
    { id: 'sla' as const, label: 'SLA Policies', icon: Clock },
    { id: 'teams' as const, label: 'Teams', icon: Users },
    { id: 'templates' as const, label: 'Notification Templates', icon: Bell },
    { id: 'audit' as const, label: 'Audit Logs', icon: FileText },
  ];

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Administration</h1>
        <p className="text-sm text-muted-foreground">System configuration and management</p>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-border scrollbar-thin">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn('flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-colors', tab === t.id ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground')}>
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Name</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Email</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Role</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Phone</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {profiles.map((p) => (
                <tr key={p.id} className="hover:bg-muted/30">
                  <td className="px-3 py-2.5 font-medium">{p.first_name} {p.last_name}</td>
                  <td className="px-3 py-2.5 text-xs">{p.email}</td>
                  <td className="px-3 py-2.5"><span className="capitalize rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">{(p.role as any)?.name?.replace(/_/g, ' ') || '—'}</span></td>
                  <td className="px-3 py-2.5 text-xs">{p.phone || '—'}</td>
                  <td className="px-3 py-2.5"><span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', p.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>{p.active ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sla' && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Name</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Priority</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Response (min)</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Arrival (min)</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Resolution (min)</th>
                <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {slaPolicies.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30">
                  <td className="px-3 py-2.5 font-medium">{s.name}</td>
                  <td className="px-3 py-2.5">{s.priority}</td>
                  <td className="px-3 py-2.5">{s.response_time_minutes}</td>
                  <td className="px-3 py-2.5">{s.arrival_time_minutes}</td>
                  <td className="px-3 py-2.5">{s.resolution_time_minutes}</td>
                  <td className="px-3 py-2.5"><span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', s.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700')}>{s.active ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
              {slaPolicies.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-sm text-muted-foreground">No SLA policies configured. Create some in the database.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'teams' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <div key={t.id} className="rounded-lg border border-border bg-card p-4">
              <p className="font-semibold text-sm">{t.team_name}</p>
              <p className="text-xs text-muted-foreground">{t.region || 'No region'}</p>
              <span className={cn('mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium', t.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700')}>{t.active ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
          {teams.length === 0 && <p className="text-sm text-muted-foreground col-span-full">No teams configured.</p>}
        </div>
      )}

      {tab === 'templates' && (
        <div className="space-y-2">
          {templates.map((t) => (
            <div key={t.id} className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{t.name}</span>
                <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium capitalize">{t.channel}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Event: {t.event_type.replace(/_/g, ' ')}</p>
              {t.subject && <p className="text-xs mt-1">Subject: {t.subject}</p>}
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t.body}</p>
            </div>
          ))}
          {templates.length === 0 && <p className="text-sm text-muted-foreground">No notification templates configured.</p>}
        </div>
      )}

      {tab === 'audit' && (
        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-3 rounded-md border border-border p-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                <Shield className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{log.action}</p>
                <p className="text-xs text-muted-foreground">
                  {log.user ? `${log.user.first_name} ${log.user.last_name}` : 'System'} — {log.object_type || '—'} {log.object_id ? `(${log.object_id.slice(0, 8)})` : ''}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{format(new Date(log.created_at), 'MMM d, yyyy HH:mm:ss')}</p>
              </div>
            </div>
          ))}
          {auditLogs.length === 0 && <p className="text-sm text-muted-foreground">No audit logs recorded.</p>}
        </div>
      )}
    </div>
  );
}
