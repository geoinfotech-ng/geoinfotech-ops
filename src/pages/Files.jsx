import React from 'react';
import { useCollection, where, orderBy } from '../hooks/useFirestore';
import { PageHeader, LoadingSpinner, EmptyState } from '../components/common/DataStates';
import { formatDateTime, fileSize } from '../utils/formatters';
import { FileText, Download } from 'lucide-react';

export default function Files() {
  const { data: fileLogs, loading } = useCollection(
    'activity_logs',
    [where('entityType', '==', 'file'), orderBy('timestamp', 'desc')],
    []
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader title="Files" description="All uploaded files with version history" />
      {fileLogs.length === 0 ? (
        <EmptyState icon={FileText} title="No files uploaded" description="Upload files from within a project" />
      ) : (
        <div className="card divide-y divide-surface-100">
          {fileLogs.map((log) => (
            <div key={log.id} className="flex items-center gap-4 px-5 py-3">
              <div className="w-9 h-9 rounded-lg bg-surface-100 flex items-center justify-center flex-shrink-0">
                <FileText size={16} className="text-ink-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-ink-800">{log.newValue?.fileName || 'Unknown'}</div>
                <div className="text-2xs text-ink-400">
                  v{log.newValue?.version || 1} · {fileSize(log.newValue?.size)} · {formatDateTime(log.timestamp)}
                </div>
              </div>
              <span className="badge-neutral">v{log.newValue?.version || 1}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
