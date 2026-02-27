import React from 'react';
import { ProgressBar } from '../common/DataStates';
import { getStatusColor } from '../../utils/formatters';
import { Target, TrendingUp } from 'lucide-react';

export function AnnualOkrCard({ okr, onClick }) {
  return (
    <div onClick={onClick} className="card p-5 cursor-pointer hover:shadow-card-hover transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Target size={16} className="text-brand-600" />
          <span className="text-sm font-semibold text-ink-900">{okr.title}</span>
        </div>
        <span className={getStatusColor(okr.status)}>{okr.status}</span>
      </div>
      {okr.description && (
        <p className="text-sm text-ink-500 mb-3 line-clamp-2">{okr.description}</p>
      )}
      <ProgressBar value={okr.progressScore} />
      <div className="text-2xs text-ink-400 mt-2">FY {okr.year}</div>
    </div>
  );
}

export function QuarterlyOkrRow({ okr, onClick }) {
  return (
    <div onClick={onClick} className="flex items-center gap-4 p-4 border-b border-surface-100 hover:bg-surface-50 cursor-pointer transition-colors">
      <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
        <span className="text-sm font-bold text-brand-700">Q{okr.quarter}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-ink-800 truncate">{okr.title}</div>
        <div className="text-2xs text-ink-500">{okr.year} · Weight: {Math.round((okr.weight || 0.25) * 100)}%</div>
      </div>
      <div className="w-32">
        <ProgressBar value={okr.progressScore} size="sm" />
      </div>
      <span className={getStatusColor(okr.status)}>{okr.status}</span>
    </div>
  );
}

export function MonthlyTargetRow({ target, onClick }) {
  const pct = target.expectedValue > 0
    ? Math.round((target.currentValue / target.expectedValue) * 100)
    : 0;

  return (
    <div onClick={onClick} className="flex items-center gap-4 p-3 border-b border-surface-100 hover:bg-surface-50 cursor-pointer transition-colors">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-ink-800">{target.targetMetric}</div>
        <div className="text-2xs text-ink-500">Month {target.month}</div>
      </div>
      <div className="text-right text-sm">
        <span className="font-semibold text-ink-800">{target.currentValue}</span>
        <span className="text-ink-400"> / {target.expectedValue}</span>
      </div>
      <div className="w-24">
        <ProgressBar value={pct} size="sm" />
      </div>
    </div>
  );
}

export function WeeklyGoalRow({ goal, onClick }) {
  return (
    <div onClick={onClick} className="flex items-center gap-4 p-3 border-b border-surface-100 hover:bg-surface-50 cursor-pointer transition-colors">
      <div className="w-8 h-8 rounded bg-surface-100 flex items-center justify-center flex-shrink-0">
        <span className="text-2xs font-bold text-ink-600">W{goal.weekNumber}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm text-ink-800 truncate">{goal.summary}</div>
        <div className="text-2xs text-ink-500">
          {goal.completedTaskCount || 0}/{goal.totalTaskCount || 0} tasks
        </div>
      </div>
      <div className="w-24">
        <ProgressBar value={goal.progressScore} size="sm" />
      </div>
    </div>
  );
}
