import React from 'react';
import { useCollection, orderBy } from '../hooks/useFirestore';
import { PageHeader, LoadingSpinner, EmptyState } from '../components/common/DataStates';
import { formatDateTime } from '../utils/formatters';
import { Activity } from 'lucide-react';

export default function ActivityLog() {
  const { data: logs, loading } = useCollection('activity_logs', [orderBy('timestamp', 'desc')], []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader title="Activity Log" description="Immutable audit trail of all system actions" />
      {logs.length === 0 ? (
        <EmptyState icon={Activity} title="No activity" description="Actions will appear here" />
      ) : (
        <div className="card divide-y divide-surface-100">
          {logs.map((log) => (
            <div key={log.id} className="px-5 py-3 flex items-start gap-4">
              <div className="w-2 h-2 rounded-full bg-brand-400 mt-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-ink-700">
                  <span className="font-medium">{log.action.replace(/_/g, ' ')}</span>
                  {' on '}
                  <span className="text-ink-500">{log.entityType}</span>
                  <span className="text-ink-400"> #{log.entityId?.slice(0, 8)}</span>
                </div>
                {log.previousValue && (
                  <div className="text-2xs text-ink-400 mt-1">
                    From: {JSON.stringify(log.previousValue)} → To: {JSON.stringify(log.newValue)}
                  </div>
                )}
                <div className="text-2xs text-ink-400 mt-1">
                  By: {log.performedBy?.slice(0, 8)} · {formatDateTime(log.timestamp)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
