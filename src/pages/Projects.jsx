import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { useCollection, where, orderBy } from '../hooks/useFirestore';
import KanbanBoard from '../components/projects/KanbanBoard';
import { PageHeader, LoadingSpinner, EmptyState, ProgressBar, StatCard } from '../components/common/DataStates';
import Modal from '../components/common/Modal';
import RoleGate from '../components/common/RoleGate';
import FileUploader from '../components/files/FileUploader';
import { createProject, createMilestone } from '../services/projectService';
import { createTask, submitTaskForReview, approveTask, rejectTask } from '../services/taskService';
import { getStatusColor, formatDate } from '../utils/formatters';
import { FolderKanban, Plus, ArrowLeft, CheckCircle, XCircle, Upload } from 'lucide-react';

export default function Projects() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [selectedProject, setSelectedProject] = useState(null);
  const [modal, setModal] = useState(null);
  const [formData, setFormData] = useState({});
  const [selectedTask, setSelectedTask] = useState(null);

  const { data: departments } = useCollection('departments', [where('isActive', '==', true)], []);
  const { data: quarterlyOkrs } = useCollection('quarterly_okrs', [where('isActive', '==', true)], []);
  const { data: allUsers } = useCollection('users', [where('isActive', '==', true)], []);
  const { data: weeklyGoals } = useCollection('weekly_goals', [where('isActive', '==', true)], []);

  const usersMap = useMemo(() => {
    const map = {};
    allUsers.forEach((u) => { map[u.id] = u; });
    return map;
  }, [allUsers]);

  const projectConstraints = can('dashboard.executive')
    ? [where('isActive', '==', true)]
    : [where('isActive', '==', true), where('departmentId', '==', user?.departmentId || '')];

  const { data: projects, loading } = useCollection('projects', projectConstraints, [user?.departmentId]);

  const { data: tasks } = useCollection(
    'tasks',
    selectedProject
      ? [where('isActive', '==', true), where('projectId', '==', selectedProject.id)]
      : [],
    [selectedProject?.id]
  );

  const { data: milestones } = useCollection(
    'milestones',
    selectedProject
      ? [where('isActive', '==', true), where('projectId', '==', selectedProject.id)]
      : [],
    [selectedProject?.id]
  );

  const handleCreateProject = async () => {
    try {
      await createProject({ ...formData, departmentId: formData.departmentId || user.departmentId }, user.uid);
      setModal(null);
      setFormData({});
    } catch (err) { alert(err.message); }
  };

  const handleCreateMilestone = async () => {
    try {
      await createMilestone({ ...formData, projectId: selectedProject.id }, user.uid);
      setModal(null);
      setFormData({});
    } catch (err) { alert(err.message); }
  };

  const handleCreateTask = async () => {
    try {
      await createTask({ ...formData, projectId: selectedProject.id }, user.uid);
      setModal(null);
      setFormData({});
    } catch (err) { alert(err.message); }
  };

  const handleTaskAction = async (action) => {
    if (!selectedTask) return;
    if (action === 'submit') await submitTaskForReview(selectedTask.id, user.uid);
    if (action === 'approve') await approveTask(selectedTask.id, user.uid);
    if (action === 'reject') await rejectTask(selectedTask.id, user.uid, 'Needs revision');
    setModal(null);
    setSelectedTask(null);
  };

  if (loading) return <LoadingSpinner />;

  if (selectedProject) {
    const projectTasks = tasks;
    const completedTasks = projectTasks.filter((t) => t.status === 'done').length;
    const deptName = departments.find((d) => d.id === selectedProject.departmentId)?.name || '';

    return (
      <div>
        <button onClick={() => setSelectedProject(null)} className="btn-ghost mb-4">
          <ArrowLeft size={16} /> Back to Projects
        </button>
        <PageHeader
          title={selectedProject.name}
          description={`${deptName} · ${selectedProject.status}`}
          actions={
            <div className="flex gap-2">
              <RoleGate permission="milestone.create">
                <button onClick={() => { setFormData({}); setModal('milestone'); }} className="btn-secondary"><Plus size={14} /> Milestone</button>
              </RoleGate>
              <RoleGate permission="task.create">
                <button onClick={() => { setFormData({}); setModal('task'); }} className="btn-primary"><Plus size={14} /> Task</button>
              </RoleGate>
              <button onClick={() => setModal('upload')} className="btn-secondary"><Upload size={14} /> Upload</button>
            </div>
          }
        />
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard label="Tasks" value={projectTasks.length} sublabel={`${completedTasks} completed`} />
          <StatCard label="Milestones" value={milestones.length} />
          <StatCard label="Health" value={`${selectedProject.healthScore || 0}%`} />
        </div>

        {milestones.length > 0 && (
          <div className="card mb-6">
            <div className="px-5 py-3 border-b border-surface-100">
              <h3 className="text-sm font-semibold text-ink-700">Milestones</h3>
            </div>
            <div className="divide-y divide-surface-100">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-center gap-4 px-5 py-3">
                  <span className={getStatusColor(m.status)}>{m.status.replace(/_/g, ' ')}</span>
                  <span className="text-sm font-medium text-ink-800 flex-1">{m.title}</span>
                  <span className="text-2xs text-ink-400">{formatDate(m.dueDate)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <h3 className="text-sm font-semibold text-ink-700 mb-3">Task Board</h3>
        <KanbanBoard
          tasks={projectTasks}
          users={usersMap}
          onTaskClick={(task) => { setSelectedTask(task); setModal('task-detail'); }}
        />

        {/* Milestone Modal */}
        <Modal open={modal === 'milestone'} onClose={() => setModal(null)} title="Create Milestone">
          <div className="space-y-4">
            <div><label className="label">Title</label><input className="input-field" value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
            <div><label className="label">Due Date</label><input className="input-field" type="date" value={formData.dueDate || ''} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} /></div>
            <button onClick={handleCreateMilestone} className="btn-primary w-full" disabled={!formData.title}>Create</button>
          </div>
        </Modal>

        {/* Task Modal */}
        <Modal open={modal === 'task'} onClose={() => setModal(null)} title="Create Task">
          <div className="space-y-4">
            <div><label className="label">Title</label><input className="input-field" value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
            <div><label className="label">Description</label><textarea className="input-field" rows={3} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
            <div>
              <label className="label">Assign To</label>
              <select className="input-field" value={formData.assignedTo || ''} onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}>
                <option value="">Unassigned</option>
                {allUsers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Milestone</label>
              <select className="input-field" value={formData.milestoneId || ''} onChange={(e) => setFormData({ ...formData, milestoneId: e.target.value })}>
                <option value="">None</option>
                {milestones.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Weekly Goal</label>
              <select className="input-field" value={formData.linkedWeeklyGoalId || ''} onChange={(e) => setFormData({ ...formData, linkedWeeklyGoalId: e.target.value })}>
                <option value="">None (will show warning)</option>
                {weeklyGoals.map((g) => <option key={g.id} value={g.id}>W{g.weekNumber}: {g.summary}</option>)}
              </select>
            </div>
            <div><label className="label">Due Date</label><input className="input-field" type="date" value={formData.dueDate || ''} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} /></div>
            <button onClick={handleCreateTask} className="btn-primary w-full" disabled={!formData.title}>Create Task</button>
          </div>
        </Modal>

        {/* Task Detail Modal */}
        <Modal open={modal === 'task-detail'} onClose={() => { setModal(null); setSelectedTask(null); }} title={selectedTask?.title || 'Task'} wide>
          {selectedTask && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className={getStatusColor(selectedTask.status)}>{selectedTask.status.replace(/_/g, ' ')}</span>
                {selectedTask.warnings?.length > 0 && <span className="badge-warning">Unlinked</span>}
              </div>
              {selectedTask.description && <p className="text-sm text-ink-600">{selectedTask.description}</p>}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-ink-500">Assigned to:</span> <span className="font-medium">{usersMap[selectedTask.assignedTo]?.name || 'Unassigned'}</span></div>
                <div><span className="text-ink-500">Due:</span> <span className="font-medium">{formatDate(selectedTask.dueDate)}</span></div>
              </div>
              <div className="flex gap-2 pt-2 border-t border-surface-200">
                {selectedTask.status === 'in_progress' && selectedTask.assignedTo === user.uid && (
                  <button onClick={() => handleTaskAction('submit')} className="btn-primary"><CheckCircle size={14} /> Submit for Review</button>
                )}
                {selectedTask.status === 'in_review' && can('task.approve') && (
                  <>
                    <button onClick={() => handleTaskAction('approve')} className="btn-primary"><CheckCircle size={14} /> Approve</button>
                    <button onClick={() => handleTaskAction('reject')} className="btn-danger"><XCircle size={14} /> Reject</button>
                  </>
                )}
              </div>
            </div>
          )}
        </Modal>

        {/* Upload Modal */}
        <Modal open={modal === 'upload'} onClose={() => setModal(null)} title="Upload File">
          <FileUploader
            departmentId={selectedProject.departmentId}
            projectId={selectedProject.id}
            milestoneId={formData.milestoneId || 'general'}
            onUploaded={() => setModal(null)}
          />
        </Modal>
      </div>
    );
  }

  // Projects list view
  return (
    <div>
      <PageHeader
        title="Projects"
        description="All projects linked to quarterly OKRs"
        actions={
          <RoleGate permission="project.create">
            <button onClick={() => { setFormData({}); setModal('project'); }} className="btn-primary"><Plus size={16} /> New Project</button>
          </RoleGate>
        }
      />
      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Create your first project linked to a quarterly OKR" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div key={p.id} onClick={() => setSelectedProject(p)} className="card p-5 cursor-pointer hover:shadow-card-hover transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h4 className="text-sm font-semibold text-ink-800">{p.name}</h4>
                <span className={getStatusColor(p.status)}>{p.status}</span>
              </div>
              <div className="text-2xs text-ink-500 mb-3">{departments.find((d) => d.id === p.departmentId)?.name || '—'}</div>
              <ProgressBar value={p.healthScore || 0} size="sm" />
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal open={modal === 'project'} onClose={() => setModal(null)} title="Create Project">
        <div className="space-y-4">
          <div><label className="label">Project Name</label><input className="input-field" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
          <div>
            <label className="label">Quarterly OKR (required)</label>
            <select className="input-field" value={formData.quarterlyOkrId || ''} onChange={(e) => setFormData({ ...formData, quarterlyOkrId: e.target.value })}>
              <option value="">Select OKR</option>
              {quarterlyOkrs.map((q) => <option key={q.id} value={q.id}>Q{q.quarter}: {q.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Department</label>
            <select className="input-field" value={formData.departmentId || user?.departmentId || ''} onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}>
              <option value="">Select</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <button onClick={handleCreateProject} className="btn-primary w-full" disabled={!formData.name || !formData.quarterlyOkrId}>Create Project</button>
        </div>
      </Modal>
    </div>
  );
}
