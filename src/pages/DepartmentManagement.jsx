import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCollection, where } from '../hooks/useFirestore';
import { createDepartment } from '../services/authService';
import { archiveDocument } from '../hooks/useFirestore';
import { logActivity } from '../services/activityService';
import { PageHeader, LoadingSpinner, EmptyState } from '../components/common/DataStates';
import Modal from '../components/common/Modal';
import RoleGate from '../components/common/RoleGate';
import { Building2, Plus, Archive } from 'lucide-react';

export default function DepartmentManagement() {
  const { user } = useAuth();
  const [modal, setModal] = useState(false);
  const [formData, setFormData] = useState({});

  const { data: departments, loading } = useCollection('departments', [where('isActive', '==', true)], []);
  const { data: allUsers } = useCollection('users', [where('isActive', '==', true)], []);

  const handleCreate = async () => {
    try {
      await createDepartment(formData, user.uid);
      setModal(false);
      setFormData({});
    } catch (err) { alert(err.message); }
  };

  const handleArchive = async (dept) => {
    if (!confirm(`Archive "${dept.name}"? This is a soft delete.`)) return;
    await archiveDocument('departments', dept.id, user.uid);
    await logActivity({ entityType: 'department', entityId: dept.id, action: 'archived', performedBy: user.uid });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader
        title="Departments"
        description={`${departments.length} active departments`}
        actions={
          <RoleGate permission="department.create">
            <button onClick={() => { setFormData({}); setModal(true); }} className="btn-primary"><Plus size={16} /> New Department</button>
          </RoleGate>
        }
      />

      {departments.length === 0 ? (
        <EmptyState icon={Building2} title="No departments" description="Create your first department" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept) => {
            const head = allUsers.find((u) => u.id === dept.headId);
            const memberCount = allUsers.filter((u) => u.departmentId === dept.id).length;
            return (
              <div key={dept.id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-sm font-semibold text-ink-800">{dept.name}</h4>
                    <p className="text-2xs text-ink-500 mt-1">{head?.name || 'No head assigned'}</p>
                  </div>
                  <RoleGate permission="department.archive">
                    <button onClick={() => handleArchive(dept)} className="btn-ghost text-ink-400 hover:text-status-danger">
                      <Archive size={14} />
                    </button>
                  </RoleGate>
                </div>
                <div className="text-2xs text-ink-500">{memberCount} member{memberCount !== 1 ? 's' : ''}</div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Create Department">
        <div className="space-y-4">
          <div><label className="label">Department Name</label><input className="input-field" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
          <div>
            <label className="label">Department Head</label>
            <select className="input-field" value={formData.headId || ''} onChange={(e) => setFormData({ ...formData, headId: e.target.value })}>
              <option value="">Select head</option>
              {allUsers.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
            </select>
          </div>
          <button onClick={handleCreate} className="btn-primary w-full" disabled={!formData.name}>Create Department</button>
        </div>
      </Modal>
    </div>
  );
}
