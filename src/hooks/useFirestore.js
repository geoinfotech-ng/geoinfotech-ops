import { useState, useEffect, useCallback } from 'react';
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit,
  onSnapshot, getDoc, getDocs,
  serverTimestamp, writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export function useCollection(collectionName, constraints = [], deps = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    const validConstraints = constraints.filter(Boolean);
    const q = validConstraints.length > 0
      ? query(collection(db, collectionName), ...validConstraints)
      : query(collection(db, collectionName));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error(`Firestore error on ${collectionName}:`, err);
        setError(err.message);
        setLoading(false);
      }
    );
    return unsub;
  }, deps);

  return { data, loading, error };
}

export function useDocument(collectionName, docId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!docId) { setLoading(false); return; }
    const unsub = onSnapshot(
      doc(db, collectionName, docId),
      (snap) => {
        if (snap.exists()) {
          setData({ id: snap.id, ...snap.data() });
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsub;
  }, [collectionName, docId]);

  return { data, loading, error };
}

export async function createDocument(collectionName, data) {
  const ref = await addDoc(collection(db, collectionName), {
    ...data,
    isActive: true,
    archivedAt: null,
    archivedBy: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateDocument(collectionName, docId, data) {
  await updateDoc(doc(db, collectionName, docId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function archiveDocument(collectionName, docId, userId) {
  await updateDoc(doc(db, collectionName, docId), {
    isActive: false,
    archivedAt: serverTimestamp(),
    archivedBy: userId,
    updatedAt: serverTimestamp(),
  });
}

export async function getDocumentOnce(collectionName, docId) {
  const snap = await getDoc(doc(db, collectionName, docId));
  if (snap.exists()) return { id: snap.id, ...snap.data() };
  return null;
}

export async function queryDocumentsOnce(collectionName, constraints = []) {
  const q = query(collection(db, collectionName), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function batchWrite(operations) {
  const batch = writeBatch(db);
  operations.forEach(({ type, ref, data }) => {
    if (type === 'set') batch.set(ref, data);
    if (type === 'update') batch.update(ref, data);
    if (type === 'delete') batch.delete(ref);
  });
  await batch.commit();
}

export { db, collection, doc, query, where, orderBy, limit, serverTimestamp };
