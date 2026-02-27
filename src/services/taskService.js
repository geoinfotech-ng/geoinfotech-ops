import { createDocument, updateDocument } from '../hooks/useFirestore';
import { logActivity } from './activityService';

function computeWarnings(data) {
  const warnings = [];
  if (!data.linkedWeeklyGoalId) warnings.push('no_weekly_goal');
  if (!data.milestoneId) warnings.push('unlinked_milestone');
  if (!data.projectId) warnings.push('unlinked_project');
  return warnings;
}

export async function createTask(data, userId) {
  const warnings = computeWarnings(data);
  const id = await createDocument('tasks', {
    projectId: data.projectId || null,
    milestoneId: data.milestoneId || null,
    linkedWeeklyGoalId: data.linkedWeeklyGoalId || null,
    title: data.title,
    description: data.description || '',
    assignedTo: data.assignedTo || null,
    status: 'todo',
    dueDate: data.dueDate || null,
    submittedForReview: false,
    approvedBy: null,
    approvedAt: null,
    warnings,
  });
  await logActivity({
    entityType: 'task', entityId: id,
    action: 'created', performedBy: userId,
    newValue: { title: data.title, assignedTo: data.assignedTo },
  });
  return id;
}

export async function updateTask(id, data, userId, previousData) {
  const updates = { ...data };
  if ('linkedWeeklyGoalId' in data || 'milestoneId' in data || 'projectId' in data) {
    const merged = { ...previousData, ...data };
    updates.warnings = computeWarnings(merged);
  }
  await updateDocument('tasks', id, updates);
  await logActivity({
    entityType: 'task', entityId: id,
    action: 'updated', performedBy: userId,
    previousValue: previousData, newValue: data,
  });
}

export async function submitTaskForReview(id, userId) {
  await updateDocument('tasks', id, {
    status: 'in_review',
    submittedForReview: true,
  });
  await logActivity({
    entityType: 'task', entityId: id,
    action: 'submitted_for_review', performedBy: userId,
  });
}

export async function approveTask(id, userId) {
  await updateDocument('tasks', id, {
    status: 'done',
    approvedBy: userId,
    approvedAt: new Date(),
  });
  await logActivity({
    entityType: 'task', entityId: id,
    action: 'approved', performedBy: userId,
  });
}

export async function rejectTask(id, userId, reason) {
  await updateDocument('tasks', id, {
    status: 'in_progress',
    submittedForReview: false,
  });
  await logActivity({
    entityType: 'task', entityId: id,
    action: 'rejected', performedBy: userId,
    newValue: { reason },
  });
}
