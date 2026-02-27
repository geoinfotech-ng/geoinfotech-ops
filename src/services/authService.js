import { createDocument, updateDocument } from '../hooks/useFirestore';
import { logActivity } from './activityService';

export async function setUserRole(targetUid, newRole, performedBy, previousRole) {
  await updateDocument('users', targetUid, { role: newRole });
  await logActivity({
    entityType: 'user',
    entityId: targetUid,
    action: 'role_changed',
    performedBy,
    previousValue: { role: previousRole },
    newValue: { role: newRole },
  });
}

export async function assignUserDepartment(targetUid, departmentId, performedBy, previousDeptId) {
  await updateDocument('users', targetUid, { departmentId });
  await logActivity({
    entityType: 'user',
    entityId: targetUid,
    action: 'department_changed',
    performedBy,
    previousValue: { departmentId: previousDeptId },
    newValue: { departmentId },
  });
}

export async function createDepartment(data, userId) {
  const id = await createDocument('departments', {
    name: data.name,
    headId: data.headId || null,
  });
  await logActivity({
    entityType: 'department',
    entityId: id,
    action: 'created',
    performedBy: userId,
    newValue: { name: data.name },
  });
  return id;
}
