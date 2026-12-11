/**
 * Harborwell Firestore Security Rules Verification Spec
 * Documents the Dirty Dozen negative test cases for emulator / rules verification.
 */

export interface DirtyDozenCase {
  id: string;
  description: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authUid: string | null;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    description: 'Cross-user profile read blocked',
    path: '/users/userA',
    operation: 'get',
    authUid: 'userB',
    emailVerified: true,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Cross-user checkIns list blocked',
    path: '/users/userA/checkIns',
    operation: 'list',
    authUid: 'userB',
    emailVerified: true,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'Unverified email user blocked from creating profile',
    path: '/users/userA',
    operation: 'create',
    authUid: 'userA',
    emailVerified: false,
    payload: { uid: 'userA', displayName: 'Alex', ageGroup: 'adult', privacyConsentAccepted: true, shareContextWithAI: false, theme: 'light' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'UID spoofing on profile creation blocked',
    path: '/users/userA',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { uid: 'userB', displayName: 'Alex', ageGroup: 'adult', privacyConsentAccepted: true, shareContextWithAI: false, theme: 'light' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'ownerId spoofing on assessment creation blocked',
    path: '/users/userA/assessments/latest',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userB', answers: '{}', activeAreas: [], removedAreas: [], selectedGoals: [], personalNote: '' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Shadow field injection (isAdmin) blocked by hasOnly',
    path: '/users/userA',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { uid: 'userA', displayName: 'Alex', ageGroup: 'adult', privacyConsentAccepted: true, shareContextWithAI: false, theme: 'light', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Orphan goal write without parent profile blocked by Master Gate',
    path: '/users/userA/goals/goal_1',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', title: 'Sleep earlier', areaId: 'sleep', stepNote: '10:30pm', status: 'in_progress' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'Client-spoofed timestamp rejected (must equal request.time)',
    path: '/users/userA/checkIns/ci_1',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', dateKey: '2026-12-10', moodRating: 4, stressLevel: 2, energyLevel: 4, sleepQuality: 4, moodLabel: 'Calm', note: '', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Immutable createdAt mutation rejected on actionItems update',
    path: '/users/userA/actionItems/item_1',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'ID poisoning (>128 chars or invalid characters) rejected',
    path: `/users/userA/goals/${'x'.repeat(140)}`,
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', title: 'Test', areaId: 'general', stepNote: '', status: 'in_progress' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Oversized activeAreas list (>10) rejected',
    path: '/users/userA/assessments/latest',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', answers: '{}', activeAreas: Array.from({ length: 15 }, (_, i) => `a${i}`), removedAreas: [], selectedGoals: [], personalNote: '' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Out-of-range moodRating (999) rejected',
    path: '/users/userA/checkIns/ci_2',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', dateKey: '2026-12-10', moodRating: 999, stressLevel: 2, energyLevel: 4, sleepQuality: 4, moodLabel: 'Calm', note: '' },
    expected: 'PERMISSION_DENIED',
  },
];
