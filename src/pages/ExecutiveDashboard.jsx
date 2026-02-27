import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { useCollection, where, orderBy } from '../hooks/useFirestore';
import { ExecutiveMetrics, ActivityFeed } from '../components/dashboard/DashboardComponents';
import { PageHeader } from '../components/common/DataStates';
import { LoadingSpinner } from '../components/common/DataStates';

export default function ExecutiveDashboard() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const isExecutive = can('dashboard.executive');

  const currentYear = new Date().getFullYear();
  const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);

  const { data: annualOkrs, loading: l1 } = useCollection(
    'annual_okrs',
    [where('isActive', '==', true), where('year', '==', currentYear)],
    [currentYear]
  );

  const quarterConstraints = isExecutive
    ? [where('isActive', '==', true), where('year', '==', currentYear)]
    : [where('isActive', '==', true), where('departmentId', '==', user?.departmentId || '')];

  const { data: quarterlyOkrs, loading: l2 } = useCollection(
    'quarterly_okrs',
    quarterConstraints,
    [currentYear, user?.departmentId]
  );

  const projectConstraints = isExecutive
    ? [where('isActive', '==', true)]
    : [where('isActive', '==', true), where('departmentId', '==', user?.departmentId || '')];

  const { data: projects, loading: l3 } = useCollection(
    'projects',
    projectConstraints,
    [user?.departmentId]
  );

  const { data: activities } = useCollection(
    'activity_logs',
    [orderBy('timestamp', 'desc')],
    []
  );

  // Count unlinked tasks
  const { data: unlinkedTasks } = useCollection(
    'tasks',
    [where('isActive', '==', true), where('warnings', 'array-contains', 'no_weekly_goal')],
    []
  );

  if (l1 || l2 || l3) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader
        title={isExecutive ? 'Executive Dashboard' : 'Department Dashboard'}
        description={isExecutive ? `FY ${currentYear} Overview` : `${user?.departmentId || 'Your'} Department`}
      />
      <ExecutiveMetrics
        annualOkrs={annualOkrs}
        quarterlyOkrs={quarterlyOkrs}
        projects={projects}
        unlinkedTaskCount={unlinkedTasks.length}
      />
      <div className="mt-6">
        <ActivityFeed activities={activities} />
      </div>
    </div>
  );
}
