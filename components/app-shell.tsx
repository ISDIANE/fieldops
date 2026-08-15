'use client';

import { useAuth } from '@/lib/auth-context';
import { RoleName } from '@/lib/types';
import {
  LayoutDashboard, ClipboardList, MapPin, Bell, Users, Building2,
  Settings, Radio, FileBarChart, Wrench, Shield, ChevronRight,
  Home, Menu, X, LogOut, Search, User,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';
import { supabase } from '@/lib/client';
import { Notification } from '@/lib/types';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: RoleName[];
  badge?: string;
}

const ALL_ROLES: RoleName[] = ['super_admin', 'om_manager', 'noc_operator', 'front_office', 'technician'];

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['super_admin', 'om_manager', 'noc_operator', 'front_office', 'technician'] },
  { label: 'Work Orders', href: '/work-orders', icon: ClipboardList, roles: ALL_ROLES },
  { label: 'Live Map', href: '/map', icon: MapPin, roles: ['super_admin', 'om_manager', 'noc_operator'] },
  { label: 'NOC Console', href: '/noc', icon: Radio, roles: ['super_admin', 'om_manager', 'noc_operator'] },
  { label: 'Customers', href: '/customers', icon: Building2, roles: ['super_admin', 'front_office', 'noc_operator', 'om_manager'] },
  { label: 'Sites', href: '/sites', icon: Building2, roles: ['super_admin', 'front_office', 'noc_operator', 'om_manager'] },
  { label: 'Assets', href: '/assets', icon: Wrench, roles: ['super_admin', 'front_office', 'noc_operator', 'om_manager'] },
  { label: 'Alert Recipients', href: '/alert-recipients', icon: Bell, roles: ['super_admin', 'noc_operator', 'front_office'] },
  { label: 'Technicians', href: '/technicians', icon: Users, roles: ['super_admin', 'om_manager', 'noc_operator'] },
  { label: 'Reports', href: '/reports', icon: FileBarChart, roles: ['super_admin', 'om_manager', 'noc_operator'] },
  { label: 'Administration', href: '/admin', icon: Settings, roles: ['super_admin', 'om_manager'] },
];

const MOBILE_NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: Home, roles: ALL_ROLES },
  { label: 'Work Orders', href: '/work-orders', icon: ClipboardList, roles: ALL_ROLES },
  { label: 'Map', href: '/map', icon: MapPin, roles: ['super_admin', 'om_manager', 'noc_operator'] },
  { label: 'Notifications', href: '/notifications', icon: Bell, roles: ALL_ROLES },
  { label: 'More', href: '/more', icon: Menu, roles: ALL_ROLES },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { profile, signOut, loading } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const roleName = (profile?.role as any)?.name as RoleName | undefined;

  const visibleNavItems = useMemo(() => {
    if (!roleName) return [];
    return NAV_ITEMS.filter((item) => item.roles.includes(roleName));
  }, [roleName]);

  const visibleMobileNavItems = useMemo(() => {
    if (!roleName) return [];
    return MOBILE_NAV_ITEMS.filter((item) => item.roles.includes(roleName));
  }, [roleName]);

  useEffect(() => {
    if (!profile) return;
    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.id)
        .eq('read', false)
        .order('created_at', { ascending: false })
        .limit(20);
      setNotifications((data as Notification[]) || []);
    };
    fetchNotifications();
    const channel = supabase
      .channel('notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` }, fetchNotifications)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [profile]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading FieldOps...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform border-r border-border bg-card transition-transform duration-200 lg:relative lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Radio className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">FieldOps</h1>
            <p className="text-[10px] text-muted-foreground">O&M Management</p>
          </div>
          <button
            className="ml-auto rounded-md p-1 text-muted-foreground hover:bg-muted lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3 scrollbar-thin">
          {visibleNavItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-md px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {profile.first_name[0]}{profile.last_name[0]}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">{profile.first_name} {profile.last_name}</p>
              <p className="truncate text-[10px] text-muted-foreground capitalize">
                {(profile.role as any)?.name?.replace('_', ' ') || 'User'}
              </p>
            </div>
            <button
              onClick={signOut}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center gap-3 border-b border-border bg-card px-4 lg:px-6">
          <button
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search work orders, sites, assets..."
              className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-md p-2 text-muted-foreground hover:bg-muted"
              >
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-border bg-popover shadow-lg z-50 animate-fade-in">
                  <div className="border-b border-border p-3">
                    <h3 className="text-sm font-semibold">Notifications</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto scrollbar-thin">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-sm text-muted-foreground">No new notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="border-b border-border p-3 hover:bg-muted/50">
                          <p className="text-sm font-medium">{n.title}</p>
                          {n.message && <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>}
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {new Date(n.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary hover:bg-primary/20"
            >
              {profile.first_name[0]}{profile.last_name[0]}
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin pb-16 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-border bg-card lg:hidden">
        {visibleMobileNavItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
