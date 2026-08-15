'use client';

import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { Building2, Wrench, Bell, Users, Settings, FileBarChart, Radio, User, ChevronRight } from 'lucide-react';
import { RoleName } from '@/lib/types';

export default function MorePage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const { profile, signOut } = useAuth();
  const roleName = (profile?.role as any)?.name as RoleName | undefined;

  const items = [
    { label: 'Customers', href: '/customers', icon: Building2, roles: ['super_admin', 'front_office', 'noc_operator', 'om_manager'] },
    { label: 'Sites', href: '/sites', icon: Building2, roles: ['super_admin', 'front_office', 'noc_operator', 'om_manager'] },
    { label: 'Assets', href: '/assets', icon: Wrench, roles: ['super_admin', 'front_office', 'noc_operator', 'om_manager'] },
    { label: 'Alert Recipients', href: '/alert-recipients', icon: Bell, roles: ['super_admin', 'noc_operator', 'front_office'] },
    { label: 'Technicians', href: '/technicians', icon: Users, roles: ['super_admin', 'om_manager', 'noc_operator'] },
    { label: 'NOC Console', href: '/noc', icon: Radio, roles: ['super_admin', 'om_manager', 'noc_operator'] },
    { label: 'Reports', href: '/reports', icon: FileBarChart, roles: ['super_admin', 'om_manager', 'noc_operator'] },
    { label: 'Administration', href: '/admin', icon: Settings, roles: ['super_admin', 'om_manager'] },
    { label: 'My Profile', href: '/profile', icon: User, roles: ['super_admin', 'om_manager', 'noc_operator', 'front_office', 'technician'] },
  ];

  const visible = items.filter((item) => roleName && item.roles.includes(roleName));

  return (
    <div className="space-y-4 p-4 lg:p-6 max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">More</h1>

      <div className="space-y-1">
        {visible.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 hover:shadow-sm transition-shadow"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
              <item.icon className="h-4 w-4" />
            </div>
            <span className="flex-1 text-sm font-medium">{item.label}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </div>
  );
}
