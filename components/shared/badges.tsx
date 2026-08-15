'use client';

import { WorkOrderStatus, Priority, Severity, SLAStatus } from '@/lib/types';
import { getStatusInfo, getPriorityInfo, getSeverityInfo, getSLAStatusInfo } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function StatusBadge({ status, size = 'sm' }: { status: WorkOrderStatus; size?: 'sm' | 'xs' }) {
  const info = getStatusInfo(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-2 py-0.5 text-[10px]',
        'bg-muted text-foreground'
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', info.color)} />
      {info.label}
    </span>
  );
}

export function PriorityBadge({ priority, size = 'sm' }: { priority: Priority; size?: 'sm' | 'xs' }) {
  const info = getPriorityInfo(priority);
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-semibold',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-2 py-0.5 text-[10px]',
        info.color, info.textColor, info.borderColor
      )}
    >
      {priority}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const info = getSeverityInfo(severity);
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize">
      <span className={cn('h-2 w-2 rounded-full', info.color)} />
      {info.label}
    </span>
  );
}

export function SLAStatusBadge({ status, size = 'sm' }: { status: SLAStatus; size?: 'sm' | 'xs' }) {
  const info = getSLAStatusInfo(status);
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-2 py-0.5 text-[10px]',
        info.color, info.textColor
      )}
    >
      {info.label}
    </span>
  );
}
