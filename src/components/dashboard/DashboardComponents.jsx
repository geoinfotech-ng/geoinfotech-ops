import React from 'react';
import { ProgressBar, StatCard } from '../common/DataStates';
import { AlertTriangle, TrendingUp, CheckCircle, Clock, FolderKanban } from 'lucide-react';
import { formatRelative } from '../../utils/formatters';

export function ExecutiveMetrics({ annualOkrs = [], quarterlyOkrs = [], projects = [], unlinkedTaskCount = 0 }) {
  const avgAnnualProgress = annualOkrs.length > 0
    ? Math.round(annualOkrs.reduce((sum, o) => sum + (o.progressScore || 0), 0) / annualOkrs.length)
    : 0;

  const activeProjects = projects.filter((p) => p.status === 'active' && p.isActive !== false);
  const avgHealth = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((sum, p) => sum + (p.healthScore || 0), 0) / activeProjects.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Annual OKR Progress" value={`${avgAnnualProgress}%`} sublabel={`${annualOkrs.length} objectives`} />
        <StatCard label="Active Projects" value={activeProjects.length} sublabel={`Avg health: ${avgHealth}%`} />
        <StatCard label="Quarterly OKRs" value={quarterlyOkrs.filter(q => q.status === 'active').length} sublabel="Active this quarter" />
        {unlinkedTaskCount > 0 && (
          <div className="card px-5 py-4 border-status-warning border-l-4">
            <div className="flex items-center gap-2 text-2xs font-medium text-status-warning uppercase tracking-wider">
              <AlertTriangle size={13} />
              Unlinked Work
            </div>
            <div className="text-2xl font-bold mt-1 text-status-warning">{unlinkedTaskCount}</div>
            <div className="text-2xs text-ink-400 mt-1">Tasks without OKR linkage</div>
          </div>
        )}
      </div>

      {/* Quarterly breakdown */}
      <div className="card">
        <div className="px-5 py-4 border-b border-surface-100">
          <h3 className="text-sm font-semibold text-ink-800">Quarterly OKR Breakdown</h3>
        </div>
        <div className="divide-y divide-surface-100">
          {quarterlyOkrs.filter(q => q.isActive !== false).map((okr) => (
            <div key={okr.id} className="flex items-center gap-4 px-5 py-3">
              <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-brand-700">Q{okr.quarter}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-ink-800 truncate">{okr.title}</div>
                <div className="text-2xs text-ink-500">{okr.departmentId}</div>
              </div>
              <div className="w-40">
                <ProgressBar value={okr.progressScore} size="sm" />
              </div>
            </div>
          ))}
          {quarterlyOkrs.length === 0 && (
            <div className="px-5 py-6 text-center text-sm text-ink-400">No quarterly OKRs yet</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function DepartmentMetrics({ quarterlyOkrs = [], monthlyTargets = [], weeklyGoals = [], projects = [] }) {
  const totalWeeklyTasks = weeklyGoals.reduce((s, g) => s + (g.totalTaskCount || 0), 0);
  const completedWeeklyTasks = weeklyGoals.reduce((s, g) => s + (g.completedTaskCount || 0), 0);
  const executionRate = totalWeeklyTasks > 0 ? Math.round((completedWeeklyTasks / totalWeeklyTasks) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Quarterly OKRs" value={quarterlyOkrs.length} sublabel="This quarter" />
      <StatCard label="Monthly Targets" value={monthlyTargets.length} sublabel="Active metrics" />
      <StatCard label="Weekly Execution" value={`${executionRate}%`} sublabel={`${completedWeeklyTasks}/${totalWeeklyTasks} tasks`} />
      <StatCard label="Projects" value={projects.filter(p => p.status === 'active').length} sublabel="Active" />
    </div>
  );
}

export function ActivityFeed({ activities = [] }) {
  return (
    <div className="card">
      <div className="px-5 py-4 border-b border-surface-100">
        <h3 className="text-sm font-semibold text-ink-800">Recent Activity</h3>
      </div>
      <div className="divide-y divide-surface-100 max-h-80 overflow-y-auto">
        {activities.slice(0, 20).map((act) => (
          <div key={act.id} className="flex items-start gap-3 px-5 py-3">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-2 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm text-ink-700">
                <span className="font-medium">{act.action.replace(/_/g, ' ')}</span>
                {' on '}
                <span className="text-ink-500">{act.entityType}</span>
              </div>
              <div className="text-2xs text-ink-400 mt-0.5">{formatRelative(act.timestamp)}</div>
            </div>
          </div>
        ))}
        {activities.length === 0 && (
          <div className="px-5 py-6 text-center text-sm text-ink-400">No activity yet</div>
        )}
      </div>
    </div>
  );
}
