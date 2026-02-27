import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 rounded-full bg-surface-100 flex items-center justify-center mb-3">
        <Icon size={22} className="text-ink-400" />
      </div>
      <h4 className="text-sm font-medium text-ink-700 mb-1">{title}</h4>
      {description && <p className="text-sm text-ink-500 max-w-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}

export function LoadingSpinner({ size = 'md' }) {
  const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex items-center justify-center py-12">
      <div className={`${sizeMap[size]} border-2 border-brand-600 border-t-transparent rounded-full animate-spin`} />
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold text-ink-900">{title}</h1>
        {description && <p className="text-sm text-ink-500 mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, sublabel, color = 'text-ink-900' }) {
  return (
    <div className="card px-5 py-4">
      <div className="text-2xs font-medium text-ink-500 uppercase tracking-wider">{label}</div>
      <div className={`text-2xl font-bold mt-1 ${color}`}>{value}</div>
      {sublabel && <div className="text-2xs text-ink-400 mt-1">{sublabel}</div>}
    </div>
  );
}

export function ProgressBar({ value = 0, size = 'md', showLabel = true }) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  const height = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';
  const color = pct >= 75 ? 'bg-status-success' : pct >= 50 ? 'bg-status-warning' : pct > 0 ? 'bg-brand-500' : 'bg-surface-300';

  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 ${height} bg-surface-200 rounded-full overflow-hidden`}>
        <div className={`${height} ${color} rounded-full transition-all duration-300`} style={{ width: `${pct}%` }} />
      </div>
      {showLabel && <span className="text-2xs font-medium text-ink-500 w-8 text-right">{pct}%</span>}
    </div>
  );
}
