import { format, formatDistanceToNow, isAfter, parseISO } from 'date-fns';

export function formatDate(timestamp) {
  if (!timestamp) return '—';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return format(date, 'MMM d, yyyy');
}

export function formatDateTime(timestamp) {
  if (!timestamp) return '—';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return format(date, 'MMM d, yyyy · h:mm a');
}

export function formatRelative(timestamp) {
  if (!timestamp) return '—';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return formatDistanceToNow(date, { addSuffix: true });
}

export function formatPercent(value) {
  if (value == null || isNaN(value)) return '0%';
  return `${Math.round(value * 100)}%`;
}

export function formatPercentRaw(value) {
  if (value == null || isNaN(value)) return '0%';
  return `${Math.round(value)}%`;
}

export function isOverdue(dueDate) {
  if (!dueDate) return false;
  const date = dueDate.toDate ? dueDate.toDate() : new Date(dueDate);
  return isAfter(new Date(), date);
}

export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str, maxLen = 80) {
  if (!str || str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '…';
}

export function getHealthColor(score) {
  if (score >= 75) return 'text-status-success';
  if (score >= 50) return 'text-status-warning';
  return 'text-status-danger';
}

export function getHealthBg(score) {
  if (score >= 75) return 'bg-status-success-bg';
  if (score >= 50) return 'bg-status-warning-bg';
  return 'bg-status-danger-bg';
}

export function getStatusColor(status) {
  const map = {
    done: 'badge-success',
    completed: 'badge-success',
    active: 'badge-info',
    in_progress: 'badge-info',
    in_review: 'badge-warning',
    todo: 'badge-neutral',
    not_started: 'badge-neutral',
    planning: 'badge-neutral',
    draft: 'badge-neutral',
    blocked: 'badge-danger',
    on_hold: 'badge-warning',
    overdue: 'badge-danger',
    cancelled: 'badge-danger',
    archived: 'badge-neutral',
  };
  return map[status] || 'badge-neutral';
}

export function fileSize(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
