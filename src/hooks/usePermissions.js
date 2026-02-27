import { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { hasPermission, isRoleAtLeast, canAccessProject, canAccessDepartment } from '../utils/permissions';

export function usePermissions() {
  const { user } = useAuth();

  return useMemo(() => ({
    can: (action) => user ? hasPermission(user.role, action) : false,
    isAtLeast: (role) => user ? isRoleAtLeast(user.role, role) : false,
    canAccessProject: (project) => user ? canAccessProject(user, project) : false,
    canAccessDepartment: (deptId) => user ? canAccessDepartment(user, deptId) : false,
    role: user?.role || null,
  }), [user]);
}
