import React, { useMemo } from 'react';
import { TASK_STATUS, TASK_STATUS_LABELS } from '../../utils/constants';
import { getStatusColor, formatDate, isOverdue } from '../../utils/formatters';
import { AlertTriangle, Clock, User, MessageSquare } from 'lucide-react';

const COLUMNS = [
  { id: TASK_STATUS.TODO, color: 'border-surface-300' },
  { id: TASK_STATUS.IN_PROGRESS, color: 'border-brand-500' },
  { id: TASK_STATUS.IN_REVIEW, color: 'border-status-warning' },
  { id: TASK_STATUS.DONE, color: 'border-status-success' },
  { id: TASK_STATUS.BLOCKED, color: 'border-status-danger' },
];

function TaskCard({ task, onClick, users = {} }) {
  const overdue = task.status !== 'done' && isOverdue(task.dueDate);
  const hasWarnings = task.warnings && task.warnings.length > 0;
  const assignee = users[task.assignedTo];

  return (
    <div
      onClick={() => onClick?.(task)}
      className="card p-3 cursor-pointer hover:shadow-card-hover transition-shadow"
    >
      {hasWarnings && (
        <div className="flex items-center gap-1 mb-2">
          <AlertTriangle size={12} className="text-status-warning" />
          <span className="text-2xs text-status-warning font-medium">Unlinked</span>
        </div>
      )}
      <div className="text-sm font-medium text-ink-800 mb-2 leading-snug">{task.title}</div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span className={`text-2xs flex items-center gap-1 ${overdue ? 'text-status-danger font-medium' : 'text-ink-400'}`}>
              <Clock size={11} />
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
        {assignee && (
          <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center" title={assignee.name}>
            <span className="text-2xs font-medium text-brand-700">
              {assignee.name?.charAt(0) || '?'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function KanbanBoard({ tasks = [], users = {}, onTaskClick }) {
  const grouped = useMemo(() => {
    const map = {};
    COLUMNS.forEach((col) => { map[col.id] = []; });
    tasks.forEach((task) => {
      if (map[task.status]) {
        map[task.status].push(task);
      }
    });
    return map;
  }, [tasks]);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((col) => (
        <div key={col.id} className="flex-shrink-0 w-64">
          <div className={`flex items-center gap-2 mb-3 pb-2 border-b-2 ${col.color}`}>
            <span className="text-sm font-semibold text-ink-700">
              {TASK_STATUS_LABELS[col.id]}
            </span>
            <span className="badge-neutral">{grouped[col.id]?.length || 0}</span>
          </div>
          <div className="space-y-2">
            {(grouped[col.id] || []).map((task) => (
              <TaskCard key={task.id} task={task} onClick={onTaskClick} users={users} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
