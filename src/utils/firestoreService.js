import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  query, where, onSnapshot, orderBy, serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const COLLECTION = 'children';

function userQuery(userId) {
  return query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
}

export function subscribeToChildren(userId, callback) {
  return onSnapshot(userQuery(userId), (snapshot) => {
    const children = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(children);
  });
}

export async function addChild(userId, data) {
  return addDoc(collection(db, COLLECTION), {
    ...data,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateChild(childId, data) {
  const ref = doc(db, COLLECTION, childId);
  return updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
}

export async function deleteChild(childId) {
  return deleteDoc(doc(db, COLLECTION, childId));
}

export async function bulkAddChildren(userId, childrenData) {
  const batch = writeBatch(db);
  childrenData.forEach((data) => {
    const ref = doc(collection(db, COLLECTION));
    batch.set(ref, {
      ...data,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  return batch.commit();
}
