import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCollection, where, orderBy } from '../hooks/useFirestore';
import { updateTask } from '../services/taskService';
import { PageHeader, LoadingSpinner, EmptyState } from '../components/common/DataStates';
import { getStatusColor, formatDate, isOverdue } from '../utils/formatters';
import { TASK_STATUS, TASK_STATUS_LABELS } from '../utils/constants';
import { CheckSquare, AlertTriangle, Clock, Play, Send } from 'lucide-react';
import { submitTaskForReview } from '../services/taskService';

export default function MyTasks() {
  const { user } = useAuth();

  const { data: tasks, loading } = useCollection(
    'tasks',
    user ? [where('isActive', '==', true), where('assignedTo', '==', user.uid)] : [],
    [user?.uid]
  );

  const startTask = async (task) => {
    await updateTask(task.id, { status: 'in_progress' }, user.uid, { status: task.status });
  };

  const submitTask = async (task) => {
    await submitTaskForReview(task.id, user.uid);
  };

  if (loading) return <LoadingSpinner />;

  const grouped = {};
  Object.values(TASK_STATUS).forEach((s) => { grouped[s] = []; });
  tasks.forEach((t) => { if (grouped[t.status]) grouped[t.status].push(t); });

  return (
    <div>
      <PageHeader title="My Tasks" description={`${tasks.length} tasks assigned to you`} />

      {tasks.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No tasks assigned" description="You don't have any tasks yet" />
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([status, items]) =>
            items.length > 0 && (
              <div key={status}>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-ink-700">{TASK_STATUS_LABELS[status]}</h3>
                  <span className="badge-neutral">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((task) => {
                    const overdue = task.status !== 'done' && isOverdue(task.dueDate);
                    return (
                      <div key={task.id} className="card p-4 flex items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-ink-800">{task.title}</span>
                            {task.warnings?.length > 0 && <AlertTriangle size={13} className="text-status-warning" />}
                          </div>
                          {task.description && <p className="text-2xs text-ink-500 mt-1 truncate">{task.description}</p>}
                        </div>
                        {task.dueDate && (
                          <span className={`text-2xs flex items-center gap-1 ${overdue ? 'text-status-danger font-medium' : 'text-ink-400'}`}>
                            <Clock size={12} /> {formatDate(task.dueDate)}
                          </span>
                        )}
                        <span className={getStatusColor(task.status)}>{task.status.replace(/_/g, ' ')}</span>
                        {task.status === 'todo' && (
                          <button onClick={() => startTask(task)} className="btn-ghost text-2xs text-brand-600">
                            <Play size={12} /> Start
                          </button>
                        )}
                        {task.status === 'in_progress' && (
                          <button onClick={() => submitTask(task)} className="btn-ghost text-2xs text-brand-600">
                            <Send size={12} /> Submit
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
