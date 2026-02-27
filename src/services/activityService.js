import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

export async function logActivity({
  entityType,
  entityId,
  action,
  performedBy,
  previousValue = null,
  newValue = null,
}) {
  try {
    await addDoc(collection(db, 'activity_logs'), {
      entityType,
      entityId,
      action,
      performedBy,
      previousValue,
      newValue,
      timestamp: serverTimestamp(),
      immutable: true,
    });
  } catch (err) {
    console.error('Failed to write activity log:', err);
  }
}
