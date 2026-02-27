import { createDocument, updateDocument, archiveDocument } from '../hooks/useFirestore';
import { logActivity } from './activityService';

// Annual OKRs
export async function createAnnualOkr(data, userId) {
  const id = await createDocument('annual_okrs', {
    year: data.year,
    title: data.title,
    description: data.description || '',
    ownerId: userId,
    progressScore: 0,
    status: 'draft',
  });
  await logActivity({
    entityType: 'annual_okr', entityId: id,
    action: 'created', performedBy: userId,
    newValue: { title: data.title, year: data.year },
  });
  return id;
}

export async function updateAnnualOkr(id, data, userId, previousData) {
  await updateDocument('annual_okrs', id, data);
  await logActivity({
    entityType: 'annual_okr', entityId: id,
    action: 'updated', performedBy: userId,
    previousValue: previousData, newValue: data,
  });
}

// Quarterly OKRs
export async function createQuarterlyOkr(data, userId) {
  const id = await createDocument('quarterly_okrs', {
    year: data.year,
    quarter: data.quarter,
    linkedAnnualOkrId: data.linkedAnnualOkrId,
    departmentId: data.departmentId,
    title: data.title,
    description: data.description || '',
    weight: data.weight || 0.25,
    progressScore: 0,
    completedMetricSum: 0,
    expectedMetricSum: 0,
    status: 'draft',
  });
  await logActivity({
    entityType: 'quarterly_okr', entityId: id,
    action: 'created', performedBy: userId,
    newValue: { title: data.title, quarter: data.quarter },
  });
  return id;
}

export async function updateQuarterlyOkr(id, data, userId, previousData) {
  await updateDocument('quarterly_okrs', id, data);
  await logActivity({
    entityType: 'quarterly_okr', entityId: id,
    action: 'updated', performedBy: userId,
    previousValue: previousData, newValue: data,
  });
}

// Monthly Targets
export async function createMonthlyTarget(data, userId) {
  const id = await createDocument('monthly_targets', {
    quarterId: data.quarterId,
    month: data.month,
    departmentId: data.departmentId,
    targetMetric: data.targetMetric,
    expectedValue: data.expectedValue || 0,
    currentValue: 0,
    progressScore: 0,
  });
  await logActivity({
    entityType: 'monthly_target', entityId: id,
    action: 'created', performedBy: userId,
    newValue: { targetMetric: data.targetMetric, month: data.month },
  });
  return id;
}

export async function updateMonthlyTarget(id, data, userId, previousData) {
  await updateDocument('monthly_targets', id, data);
  await logActivity({
    entityType: 'monthly_target', entityId: id,
    action: 'updated', performedBy: userId,
    previousValue: previousData, newValue: data,
  });
}

// Weekly Goals
export async function createWeeklyGoal(data, userId) {
  const id = await createDocument('weekly_goals', {
    monthId: data.monthId,
    weekNumber: data.weekNumber,
    departmentId: data.departmentId,
    summary: data.summary,
    progressScore: 0,
    completedTaskCount: 0,
    totalTaskCount: 0,
  });
  await logActivity({
    entityType: 'weekly_goal', entityId: id,
    action: 'created', performedBy: userId,
    newValue: { summary: data.summary, weekNumber: data.weekNumber },
  });
  return id;
}

export async function updateWeeklyGoal(id, data, userId, previousData) {
  await updateDocument('weekly_goals', id, data);
  await logActivity({
    entityType: 'weekly_goal', entityId: id,
    action: 'updated', performedBy: userId,
    previousValue: previousData, newValue: data,
  });
}

// Archive any OKR entity
export async function archiveOkrEntity(collectionName, id, userId) {
  await archiveDocument(collectionName, id, userId);
  await logActivity({
    entityType: collectionName.replace('_', ' '), entityId: id,
    action: 'archived', performedBy: userId,
  });
}
