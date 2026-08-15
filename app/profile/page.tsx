'use client';

import { AppShell } from '@/components/app-shell';
import { ProtectedRoute } from '@/components/protected-route';
import { useAuth } from '@/lib/auth-context';
import { LogOut, User, Mail, Phone, Shield } from 'lucide-react';

export default function ProfilePage() {
  return (
    <ProtectedRoute><AppShell><Content /></AppShell></ProtectedRoute>
  );
}

function Content() {
  const { profile, signOut } = useAuth();
  const roleName = (profile?.role as any)?.name;

  return (
    <div className="space-y-4 p-4 lg:p-6 max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>

      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
            {profile?.first_name?.[0]}{profile?.last_name?.[0]}
          </div>
          <div>
            <h2 className="text-lg font-semibold">{profile?.first_name} {profile?.last_name}</h2>
            <p className="text-sm text-muted-foreground capitalize">{roleName?.replace(/_/g, ' ') || 'User'}</p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-3 rounded-md border border-border p-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm font-medium">{profile?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-md border border-border p-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Phone</p>
              <p className="text-sm font-medium">{profile?.phone || 'Not set'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-md border border-border p-3">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Role</p>
              <p className="text-sm font-medium capitalize">{roleName?.replace(/_/g, ' ') || '—'}</p>
            </div>
          </div>
        </div>

        <button
          onClick={signOut}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );
}
