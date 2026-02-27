import { ROLES, ROLE_HIERARCHY } from './constants';

const PERMISSIONS = {
  // Department management
  'department.create': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  'department.edit': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  'department.archive': [ROLES.SUPER_ADMIN],

  // User management
  'user.promote': [ROLES.SUPER_ADMIN],
  'user.demote': [ROLES.SUPER_ADMIN],
  'user.manage': [ROLES.SUPER_ADMIN, ROLES.ADMIN],

  // Annual OKRs
  'annual_okr.create': [ROLES.SUPER_ADMIN],
  'annual_okr.edit': [ROLES.SUPER_ADMIN],

  // Quarterly OKRs
  'quarterly_okr.create': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  'quarterly_okr.edit': [ROLES.SUPER_ADMIN, ROLES.ADMIN],

  // Monthly targets
  'monthly_target.create': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],
  'monthly_target.edit': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],

  // Weekly goals
  'weekly_goal.create': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],
  'weekly_goal.edit': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],

  // Projects
  'project.create': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  'project.edit': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],
  'project.archive': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  'project.visibility': [ROLES.SUPER_ADMIN, ROLES.ADMIN],

  // Milestones
  'milestone.create': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],
  'milestone.edit': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],

  // Tasks
  'task.create': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],
  'task.assign': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],
  'task.update': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
  'task.approve': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER],

  // Files
  'file.upload': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
  'file.delete': [ROLES.SUPER_ADMIN, ROLES.ADMIN],

  // Dashboards
  'dashboard.executive': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  'dashboard.department': [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],

  // Activity logs
  'activity.view_all': [ROLES.SUPER_ADMIN, ROLES.ADMIN],

  // Archive view
  'archive.view': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
};

export function hasPermission(userRole, action) {
  if (userRole === ROLES.SUPER_ADMIN) return true;
  const allowed = PERMISSIONS[action];
  if (!allowed) return false;
  return allowed.includes(userRole);
}

export function isRoleAtLeast(userRole, minimumRole) {
  return (ROLE_HIERARCHY[userRole] || 0) >= (ROLE_HIERARCHY[minimumRole] || 999);
}

export function canAccessProject(user, project) {
  if (user.role === ROLES.SUPER_ADMIN) return true;
  if (user.departmentId === project.departmentId) return true;
  if (project.visibilityOverrides && project.visibilityOverrides.includes(user.uid)) return true;
  return false;
}

export function canAccessDepartment(user, departmentId) {
  if (user.role === ROLES.SUPER_ADMIN || user.role === ROLES.ADMIN) return true;
  return user.departmentId === departmentId;
}
