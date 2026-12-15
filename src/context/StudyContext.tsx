import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  ensureUserProfile,
  fetchUserProgress,
  loadLocalProfile,
  loadLocalProgress,
  MAX_NOTES_LENGTH,
  MAX_USER_CODE_LENGTH,
  saveLocalProfile,
  saveLocalProgress,
  saveProgressRecord,
  updateUserProfile,
} from '../services/progressService';
import type {
  ProgressRecord,
  ProgressStatus,
  TargetRole,
  UserStudyProfile,
} from '../types/interview';

const THEME_STORAGE_KEY = 'jvmprep_theme_v1';

interface StudyContextValue {
  user: User | null;
  authReady: boolean;
  syncing: boolean;
  syncError: string | null;
  clearSyncError: () => void;
  profile: UserStudyProfile;
  progressMap: Record<string, ProgressRecord>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updatePreferences: (updates: { targetRole?: TargetRole; dailyGoal?: number; displayName?: string }) => Promise<void>;
  getProgress: (itemId: string) => ProgressRecord | undefined;
  setStatus: (itemId: string, kind: 'concept' | 'coding', conceptId: string, status: ProgressStatus) => void;
  toggleBookmark: (itemId: string, kind: 'concept' | 'coding', conceptId: string) => void;
  saveNotes: (itemId: string, kind: 'concept' | 'coding', conceptId: string, notes: string) => void;
  saveUserCode: (itemId: string, userCode: string) => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function resolveInitialTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserStudyProfile>(() => loadLocalProfile());
  const [progressMap, setProgressMap] = useState<Record<string, ProgressRecord>>(() =>
    loadLocalProgress()
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(resolveInitialTheme);

  const cloudKeysRef = useRef<Set<string>>(new Set());
  const progressRef = useRef<Record<string, ProgressRecord>>(progressMap);
  const debounceTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    progressRef.current = progressMap;
  }, [progressMap]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const clearSyncError = useCallback(() => setSyncError(null), []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        cloudKeysRef.current = new Set();
        setProfile(loadLocalProfile());
        setProgressMap(loadLocalProgress());
        return;
      }

      setSyncing(true);
      setSyncError(null);
      try {
        const userProfile = await ensureUserProfile(firebaseUser.uid, firebaseUser.displayName);
        setProfile(userProfile);

        const cloudProgress = await fetchUserProgress(firebaseUser.uid);
        cloudKeysRef.current = new Set(Object.keys(cloudProgress));
        setProgressMap(cloudProgress);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load cloud study progress.';
        setSyncError(msg);
      } finally {
        setSyncing(false);
      }
    });

    return () => {
      unsubscribe();
      Object.values(debounceTimersRef.current).forEach(clearTimeout);
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setSyncError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setSyncError(msg);
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setSyncError(null);
    try {
      await signOut(auth);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sign-out failed.');
    }
  }, []);

  const updatePreferences = useCallback(
    async (updates: { targetRole?: TargetRole; dailyGoal?: number; displayName?: string }) => {
      setSyncError(null);
      const nextProfile: UserStudyProfile = {
        ...profile,
        displayName: updates.displayName ?? profile.displayName,
        targetRole: updates.targetRole ?? profile.targetRole,
        dailyGoal:
          updates.dailyGoal !== undefined
            ? Math.max(1, Math.min(100, Math.round(updates.dailyGoal)))
            : profile.dailyGoal,
      };
      setProfile(nextProfile);

      if (!user) {
        saveLocalProfile(nextProfile);
        return;
      }

      try {
        await updateUserProfile(user.uid, {
          displayName: nextProfile.displayName,
          targetRole: nextProfile.targetRole,
          dailyGoal: nextProfile.dailyGoal,
        });
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Failed to save preferences.');
      }
    },
    [profile, user]
  );

  const persistRecord = useCallback(
    (record: ProgressRecord, immediate: boolean) => {
      if (!user) {
        saveLocalProgress(progressRef.current);
        return;
      }

      const uid = user.uid;
      const runSave = async () => {
        try {
          const existsInCloud = cloudKeysRef.current.has(record.itemId);
          await saveProgressRecord(uid, record, existsInCloud);
          cloudKeysRef.current.add(record.itemId);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : 'Cloud sync error.');
        }
      };

      if (debounceTimersRef.current[record.itemId]) {
        clearTimeout(debounceTimersRef.current[record.itemId]);
        delete debounceTimersRef.current[record.itemId];
      }

      if (immediate) {
        void runSave();
      } else {
        debounceTimersRef.current[record.itemId] = setTimeout(() => {
          delete debounceTimersRef.current[record.itemId];
          void runSave();
        }, 1200);
      }
    },
    [user]
  );

  const mutateRecord = useCallback(
    (
      itemId: string,
      kind: 'concept' | 'coding',
      conceptId: string,
      updater: (prev: ProgressRecord) => ProgressRecord,
      immediate: boolean
    ) => {
      const existing: ProgressRecord = progressRef.current[itemId] ?? {
        itemId,
        kind,
        conceptId,
        status: 'unseen',
        bookmarked: false,
        notes: '',
        userCode: '',
      };

      const next = updater(existing);
      const updatedRecord: ProgressRecord = {
        ...next,
        notes: next.notes.slice(0, MAX_NOTES_LENGTH),
        userCode: next.userCode.slice(0, MAX_USER_CODE_LENGTH),
        updatedAt: Date.now(),
      };

      const nextMap = { ...progressRef.current, [itemId]: updatedRecord };
      progressRef.current = nextMap;
      setProgressMap(nextMap);
      persistRecord(updatedRecord, immediate);
    },
    [persistRecord]
  );

  const getProgress = useCallback(
    (itemId: string) => progressMap[itemId],
    [progressMap]
  );

  const setStatus = useCallback(
    (itemId: string, kind: 'concept' | 'coding', conceptId: string, status: ProgressStatus) => {
      mutateRecord(itemId, kind, conceptId, (prev) => ({ ...prev, status }), true);
    },
    [mutateRecord]
  );

  const toggleBookmark = useCallback(
    (itemId: string, kind: 'concept' | 'coding', conceptId: string) => {
      mutateRecord(
        itemId,
        kind,
        conceptId,
        (prev) => ({ ...prev, bookmarked: !prev.bookmarked }),
        true
      );
    },
    [mutateRecord]
  );

  const saveNotes = useCallback(
    (itemId: string, kind: 'concept' | 'coding', conceptId: string, notes: string) => {
      mutateRecord(itemId, kind, conceptId, (prev) => ({ ...prev, notes }), false);
    },
    [mutateRecord]
  );

  const saveUserCode = useCallback(
    (itemId: string, userCode: string) => {
      mutateRecord(itemId, 'coding', 'coding', (prev) => ({ ...prev, userCode }), false);
    },
    [mutateRecord]
  );

  const value = useMemo<StudyContextValue>(
    () => ({
      user,
      authReady,
      syncing,
      syncError,
      clearSyncError,
      profile,
      progressMap,
      theme,
      toggleTheme,
      signInWithGoogle,
      signOutUser,
      updatePreferences,
      getProgress,
      setStatus,
      toggleBookmark,
      saveNotes,
      saveUserCode,
    }),
    [
      user,
      authReady,
      syncing,
      syncError,
      clearSyncError,
      profile,
      progressMap,
      theme,
      toggleTheme,
      signInWithGoogle,
      signOutUser,
      updatePreferences,
      getProgress,
      setStatus,
      toggleBookmark,
      saveNotes,
      saveUserCode,
    ]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
