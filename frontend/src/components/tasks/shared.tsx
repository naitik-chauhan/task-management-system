import { TaskPriority, User } from '@/types';
import { Flag } from 'lucide-react';

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  Urgent: '#DC2626',
  High: '#EA580C',
  Medium: '#D97706',
  Low: '#6B7280',
  'No Priority': '#9CA3AF',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  if (priority === 'No Priority') {
    return <span className="text-xs text-base-muted">No Priority</span>;
  }
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium"
      style={{ color: PRIORITY_COLORS[priority] }}
    >
      <Flag size={12} />
      {priority}
    </span>
  );
}

export function Avatar({ user, size = 24 }: { user: User | null; size?: number }) {
  if (!user) {
    return (
      <div
        className="flex items-center justify-center rounded-full border border-dashed border-base-border text-base-muted"
        style={{ width: size, height: size, fontSize: size * 0.45 }}
      >
        +
      </div>
    );
  }
  return (
    <div
      title={user.fullName}
      className="flex items-center justify-center rounded-full font-semibold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        backgroundColor: user.avatarColor,
      }}
    >
      {user.fullName.charAt(0).toUpperCase()}
    </div>
  );
}

export function LabelPill({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-base-border px-2 py-0.5 text-[11px] text-base-muted">
      {label}
    </span>
  );
}

export function formatDate(dateStr: string | null) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
}
