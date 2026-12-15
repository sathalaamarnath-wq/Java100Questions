import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { ProgressRecord, ProgressStatus, TargetRole, UserStudyProfile } from '../types/interview';

const LOCAL_STORAGE_PROGRESS_KEY = 'jvmprep_guest_progress_v1';
const LOCAL_STORAGE_PROFILE_KEY = 'jvmprep_guest_profile_v1';

// Validation constants synchronized with firebase-blueprint.json
export const MAX_DISPLAY_NAME = 100;
export const MAX_NOTES_LENGTH = 4000;
export const MAX_USER_CODE_LENGTH = 8000;
const ITEM_ID_REGEX = /^[a-z0-9-]+$/;
const CONCEPT_ID_REGEX = /^[a-z0-9-]+$/;

const VALID_ROLES: TargetRole[] = [
  'Junior Java Dev',
  'Mid-Level Backend',
  'Senior Java Engineer',
  'Staff / Architect',
];

const VALID_STATUSES: ProgressStatus[] = ['unseen', 'review', 'mastered'];

function sanitizeDisplayName(name: string | null | undefined): string {
  const trimmed = (name ?? '').trim().slice(0, MAX_DISPLAY_NAME);
  return trimmed.length > 0 ? trimmed : 'Java Developer';
}

function sanitizeRole(role: string | undefined): TargetRole {
  if (role && VALID_ROLES.includes(role as TargetRole)) {
    return role as TargetRole;
  }
  return 'Senior Java Engineer';
}

function sanitizeGoal(goal: number | undefined): number {
  const parsed = Math.round(Number(goal ?? 10));
  if (!Number.isFinite(parsed)) return 10;
  return Math.max(1, Math.min(100, parsed));
}

function sanitizeStatus(status: string | undefined): ProgressStatus {
  if (status && VALID_STATUSES.includes(status as ProgressStatus)) {
    return status as ProgressStatus;
  }
  return 'unseen';
}

export function loadLocalProgress(): Record<string, ProgressRecord> {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ProgressRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLocalProgress(progressMap: Record<string, ProgressRecord>): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_PROGRESS_KEY, JSON.stringify(progressMap));
  } catch {
    // Ignore storage quota issues in guest mode
  }
}

export function loadLocalProfile(): UserStudyProfile {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserStudyProfile>;
      return {
        uid: 'guest',
        displayName: sanitizeDisplayName(parsed.displayName),
        targetRole: sanitizeRole(parsed.targetRole),
        dailyGoal: sanitizeGoal(parsed.dailyGoal),
      };
    }
  } catch {
    // Ignore parse error
  }
  return {
    uid: 'guest',
    displayName: 'Java Developer',
    targetRole: 'Senior Java Engineer',
    dailyGoal: 12,
  };
}

export function saveLocalProfile(profile: UserStudyProfile): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

export async function ensureUserProfile(
  uid: string,
  displayName?: string | null
): Promise<UserStudyProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid,
        displayName: sanitizeDisplayName(data.displayName as string),
        targetRole: sanitizeRole(data.targetRole as string),
        dailyGoal: sanitizeGoal(data.dailyGoal as number),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const localProfile = loadLocalProfile();
  const safeName = sanitizeDisplayName(displayName || localProfile.displayName);
  const safeRole = sanitizeRole(localProfile.targetRole);
  const safeGoal = sanitizeGoal(localProfile.dailyGoal);

  try {
    await setDoc(ref, {
      uid,
      displayName: safeName,
      targetRole: safeRole,
      dailyGoal: safeGoal,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      uid,
      displayName: safeName,
      targetRole: safeRole,
      dailyGoal: safeGoal,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName?: string; targetRole?: TargetRole; dailyGoal?: number }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.displayName !== undefined) {
    payload.displayName = sanitizeDisplayName(updates.displayName);
  }
  if (updates.targetRole !== undefined) {
    payload.targetRole = sanitizeRole(updates.targetRole);
  }
  if (updates.dailyGoal !== undefined) {
    payload.dailyGoal = sanitizeGoal(updates.dailyGoal);
  }

  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserProgress(uid: string): Promise<Record<string, ProgressRecord>> {
  const path = `users/${uid}/progress`;
  try {
    const q = query(
      collection(db, 'users', uid, 'progress'),
      where('userId', '==', uid),
      limit(950)
    );
    const snap = await getDocs(q);
    const map: Record<string, ProgressRecord> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const itemId = String(data.itemId ?? docSnap.id);
      map[itemId] = {
        itemId,
        kind: data.kind === 'coding' ? 'coding' : 'concept',
        conceptId: String(data.conceptId ?? 'core-java'),
        status: sanitizeStatus(data.status as string),
        bookmarked: Boolean(data.bookmarked),
        notes: typeof data.notes === 'string' ? data.notes.slice(0, MAX_NOTES_LENGTH) : '',
        userCode: typeof data.userCode === 'string' ? data.userCode.slice(0, MAX_USER_CODE_LENGTH) : '',
        updatedAt:
          data.updatedAt && typeof data.updatedAt.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : Date.now(),
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProgressRecord(
  uid: string,
  record: ProgressRecord,
  alreadyExistsInCloud: boolean
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    return;
  }
  const safeItemId = record.itemId.toLowerCase().slice(0, 32);
  const safeConceptId = record.conceptId.toLowerCase().slice(0, 40);
  if (!ITEM_ID_REGEX.test(safeItemId) || !CONCEPT_ID_REGEX.test(safeConceptId)) {
    throw new Error('Invalid progress record identifier.');
  }

  const safeStatus = sanitizeStatus(record.status);
  const safeBookmarked = Boolean(record.bookmarked);
  const safeNotes = (record.notes ?? '').slice(0, MAX_NOTES_LENGTH);
  const safeUserCode = (record.userCode ?? '').slice(0, MAX_USER_CODE_LENGTH);

  const path = `users/${uid}/progress/${safeItemId}`;
  const ref = doc(db, 'users', uid, 'progress', safeItemId);

  if (alreadyExistsInCloud) {
    try {
      await updateDoc(ref, {
        status: safeStatus,
        bookmarked: safeBookmarked,
        notes: safeNotes,
        userCode: safeUserCode,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      // Fallback check if doc was deleted or not yet present
      const existingSnap = await getDoc(ref).catch(() => null);
      if (existingSnap && existingSnap.exists()) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  }

  try {
    await setDoc(ref, {
      userId: uid,
      itemId: safeItemId,
      kind: record.kind === 'coding' ? 'coding' : 'concept',
      conceptId: safeConceptId,
      status: safeStatus,
      bookmarked: safeBookmarked,
      notes: safeNotes,
      userCode: safeUserCode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
