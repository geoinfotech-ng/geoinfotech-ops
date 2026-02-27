import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { useCollection, where } from '../hooks/useFirestore';
import { setUserRole, assignUserDepartment } from '../services/authService';
import { PageHeader, LoadingSpinner, EmptyState } from '../components/common/DataStates';
import Modal from '../components/common/Modal';
import { ROLES } from '../utils/constants';
import { getInitials } from '../utils/formatters';
import { Users, Shield } from 'lucide-react';

export default function UserManagement() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [selectedUser, setSelectedUser] = useState(null);
  const [modal, setModal] = useState(false);

  const { data: allUsers, loading } = useCollection('users', [where('isActive', '==', true)], []);
  const { data: departments } = useCollection('departments', [where('isActive', '==', true)], []);

  const handleRoleChange = async (newRole) => {
    if (!selectedUser) return;
    await setUserRole(selectedUser.id, newRole, user.uid, selectedUser.role);
    setModal(false);
    setSelectedUser(null);
  };

  const handleDeptChange = async (deptId) => {
    if (!selectedUser) return;
    await assignUserDepartment(selectedUser.id, deptId, user.uid, selectedUser.departmentId);
    setModal(false);
    setSelectedUser(null);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader title="People" description={`${allUsers.length} active users`} />

      {allUsers.length === 0 ? (
        <EmptyState icon={Users} title="No users" description="Users appear after signing in" />
      ) : (
        <div className="card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200">
                <th className="text-left px-5 py-3 text-2xs font-medium text-ink-500 uppercase tracking-wider">User</th>
                <th className="text-left px-5 py-3 text-2xs font-medium text-ink-500 uppercase tracking-wider">Role</th>
                <th className="text-left px-5 py-3 text-2xs font-medium text-ink-500 uppercase tracking-wider">Department</th>
                <th className="text-right px-5 py-3 text-2xs font-medium text-ink-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {allUsers.map((u) => {
                const dept = departments.find((d) => d.id === u.departmentId);
                return (
                  <tr key={u.id} className="hover:bg-surface-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
                          <span className="text-2xs font-medium text-brand-700">{getInitials(u.name)}</span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-ink-800">{u.name}</div>
                          <div className="text-2xs text-ink-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="badge-info">{u.role}</span>
                    </td>
                    <td className="px-5 py-3 text-sm text-ink-600">{dept?.name || '—'}</td>
                    <td className="px-5 py-3 text-right">
                      {can('user.manage') && u.id !== user.uid && (
                        <button
                          onClick={() => { setSelectedUser(u); setModal(true); }}
                          className="btn-ghost text-2xs"
                        >
                          <Shield size={13} /> Manage
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => { setModal(false); setSelectedUser(null); }} title={`Manage: ${selectedUser?.name || ''}`}>
        {selectedUser && (
          <div className="space-y-6">
            <div>
              <label className="label">Role</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(ROLES).map((r) => (
                  <button
                    key={r}
                    onClick={() => handleRoleChange(r)}
                    className={`p-3 rounded-md border text-sm font-medium transition-colors ${
                      selectedUser.role === r
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-surface-200 text-ink-600 hover:bg-surface-50'
                    }`}
                    disabled={!can('user.promote')}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Department</label>
              <select
                className="input-field"
                value={selectedUser.departmentId || ''}
                onChange={(e) => handleDeptChange(e.target.value)}
              >
                <option value="">No department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
