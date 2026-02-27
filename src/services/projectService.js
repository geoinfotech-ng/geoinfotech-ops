import { createDocument, updateDocument, archiveDocument } from '../hooks/useFirestore';
import { logActivity } from './activityService';

export async function createProject(data, userId) {
  if (!data.quarterlyOkrId) {
    throw new Error('Every project must be linked to a Quarterly OKR.');
  }
  const id = await createDocument('projects', {
    name: data.name,
    departmentId: data.departmentId,
    quarterlyOkrId: data.quarterlyOkrId,
    createdBy: userId,
    visibilityOverrides: data.visibilityOverrides || [],
    status: 'planning',
    healthScore: 100,
  });
  await logActivity({
    entityType: 'project', entityId: id,
    action: 'created', performedBy: userId,
    newValue: { name: data.name, departmentId: data.departmentId },
  });
  return id;
}

export async function updateProject(id, data, userId, previousData) {
  await updateDocument('projects', id, data);
  await logActivity({
    entityType: 'project', entityId: id,
    action: 'updated', performedBy: userId,
    previousValue: previousData, newValue: data,
  });
}

export async function archiveProject(id, userId) {
  await archiveDocument('projects', id, userId);
  await logActivity({
    entityType: 'project', entityId: id,
    action: 'archived', performedBy: userId,
  });
}

export async function createMilestone(data, userId) {
  const id = await createDocument('milestones', {
    projectId: data.projectId,
    title: data.title,
    dueDate: data.dueDate,
    status: 'not_started',
  });
  await logActivity({
    entityType: 'milestone', entityId: id,
    action: 'created', performedBy: userId,
    newValue: { title: data.title, projectId: data.projectId },
  });
  return id;
}

export async function updateMilestone(id, data, userId, previousData) {
  await updateDocument('milestones', id, data);
  await logActivity({
    entityType: 'milestone', entityId: id,
    action: 'updated', performedBy: userId,
    previousValue: previousData, newValue: data,
  });
}
