/**
 * Security Rule Verification Suite — JVMPrep ("Dirty Dozen" Payloads)
 * Intended for execution with @firebase/rules-unit-testing against Firestore Emulator.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on User Create',
    operation: 'create',
    path: 'users/victim_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: {
      uid: 'victim_uid',
      displayName: 'Spoofer',
      targetRole: 'Senior Java Engineer',
      dailyGoal: 10,
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User Profile Read',
    operation: 'get',
    path: 'users/victim_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'User Collection Enumeration',
    operation: 'list',
    path: 'users',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Profile Create',
    operation: 'create',
    path: 'users/user_1',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      uid: 'user_1',
      displayName: 'Dev',
      targetRole: 'Senior Java Engineer',
      dailyGoal: 15,
      isAdmin: true,
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Email Write',
    operation: 'create',
    path: 'users/user_1',
    auth: { uid: 'user_1', email_verified: false },
    payload: {
      uid: 'user_1',
      displayName: 'Unverified Dev',
      targetRole: 'Mid-Level Backend',
      dailyGoal: 10,
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: 'users/user_1',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      uid: 'user_1',
      displayName: 'Time Traveler',
      targetRole: 'Senior Java Engineer',
      dailyGoal: 10,
      createdAt: new Date('2020-01-01T00:00:00Z'),
      updatedAt: new Date('2020-01-01T00:00:00Z'),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Progress Write (Missing Parent User Doc)',
    operation: 'create',
    path: 'users/orphan_uid/progress/core-001',
    auth: { uid: 'orphan_uid', email_verified: true },
    payload: {
      userId: 'orphan_uid',
      itemId: 'core-001',
      kind: 'concept',
      conceptId: 'core-java',
      status: 'mastered',
      bookmarked: false,
      notes: '',
      userCode: '',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Progress Identity Spoofing',
    operation: 'create',
    path: 'users/user_1/progress/core-001',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      userId: 'victim_uid',
      itemId: 'core-001',
      kind: 'concept',
      conceptId: 'core-java',
      status: 'mastered',
      bookmarked: false,
      notes: '',
      userCode: '',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path ID Poisoning',
    operation: 'create',
    path: 'users/user_1/progress/' + 'a'.repeat(200),
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      userId: 'user_1',
      itemId: 'core-001',
      kind: 'concept',
      conceptId: 'core-java',
      status: 'mastered',
      bookmarked: false,
      notes: '',
      userCode: '',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value Poisoning / Oversized Notes Payload',
    operation: 'update',
    path: 'users/user_1/progress/core-001',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      notes: 'X'.repeat(4001),
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable Field Mutation on Progress Update',
    operation: 'update',
    path: 'users/user_1/progress/core-001',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      conceptId: 'spring-boot',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Shadow Key Smuggling on Progress Update',
    operation: 'update',
    path: 'users/user_1/progress/core-001',
    auth: { uid: 'user_1', email_verified: true },
    payload: {
      status: 'mastered',
      scoreOverride: 999,
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
];
