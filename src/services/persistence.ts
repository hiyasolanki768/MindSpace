import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { STRATEGIES } from '../data/supportContent';
import {
  ActionPlanItem,
  AgeGroup,
  AssessmentAnswers,
  GoalId,
  MoodCheckIn,
  PersonalGoal,
  SupportAreaId,
  ThemeMode,
  UsefulnessRating,
  UserProfile,
  WeeklyReflection,
  WellnessReminder,
  WorkspaceState,
} from '../types/wellness';

const LOCAL_STORAGE_KEY = 'mindspace_workspace_v1';
const LEGACY_LOCAL_STORAGE_KEY = 'harborwell_workspace_v1';

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultWorkspace(uid = 'local_guest', displayName = 'Guest'): WorkspaceState {
  return {
    profile: {
      uid,
      displayName,
      ageGroup: 'adult',
      privacyConsentAccepted: false,
      shareContextWithAI: false,
      theme: 'light',
    },
    answers: null,
    activeAreas: [],
    removedAreas: [],
    selectedGoals: [],
    personalNote: '',
    assessmentCompleted: false,
    actionItems: [],
    checkIns: [],
    reflections: [],
    goals: [],
    reminders: [],
  };
}

export function buildActionItemsFromStrategies(
  strategyIds: string[],
  ownerId: string
): ActionPlanItem[] {
  const uniqueIds = Array.from(new Set(strategyIds)).slice(0, 6);
  return uniqueIds
    .map((sid) => STRATEGIES.find((s) => s.id === sid))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((strat) => ({
      id: `item_${strat.id}`,
      ownerId,
      strategyId: strat.id,
      title: strat.title.slice(0, 140),
      areaId: strat.areaId,
      durationLabel: strat.durationLabel.slice(0, 40),
      active: true,
      completedToday: false,
      lastCompletedDate: '',
      timesCompleted: 0,
      usefulness: 'unrated' as UsefulnessRating,
      reflectionNote: '',
    }));
}

export function loadLocalWorkspace(): WorkspaceState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY) || localStorage.getItem(LEGACY_LOCAL_STORAGE_KEY);
    if (!raw) return createDefaultWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    const base = createDefaultWorkspace();
    const today = todayDateKey();
    const actionItems = Array.isArray(parsed.actionItems)
      ? parsed.actionItems.map((item) => ({
          ...item,
          completedToday: item.lastCompletedDate === today ? Boolean(item.completedToday) : false,
        }))
      : [];
    return {
      ...base,
      ...parsed,
      profile: {
        ...base.profile,
        ...(parsed.profile || {}),
      },
      actionItems,
      checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : [],
      reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
    };
  } catch {
    return createDefaultWorkspace();
  }
}

export function saveLocalWorkspace(state: WorkspaceState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues silently
  }
}

export function clearLocalWorkspace(): void {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function clampString(val: string, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

// -----------------------------------------------------------------------------
// Cloud Persistence (Firebase Firestore with Blueprint-Synced Validation)
// -----------------------------------------------------------------------------

export async function loadCloudWorkspace(uid: string, fallbackName: string): Promise<WorkspaceState> {
  const userPath = `users/${uid}`;
  let profileSnap;
  try {
    profileSnap = await getDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  const base = createDefaultWorkspace(uid, clampString(fallbackName || 'Member', 80) || 'Member');
  if (!profileSnap.exists()) {
    return base;
  }

  const pData = profileSnap.data();
  const profile: UserProfile = {
    uid,
    displayName: typeof pData.displayName === 'string' ? pData.displayName : base.profile.displayName,
    ageGroup:
      pData.ageGroup === 'teen' || pData.ageGroup === 'adult' || pData.ageGroup === 'prefer_not_to_say'
        ? pData.ageGroup
        : 'adult',
    privacyConsentAccepted: Boolean(pData.privacyConsentAccepted),
    shareContextWithAI: Boolean(pData.shareContextWithAI),
    theme: pData.theme === 'dark' ? 'dark' : 'light',
  };

  let answers: AssessmentAnswers | null = null;
  let activeAreas: SupportAreaId[] = [];
  let removedAreas: SupportAreaId[] = [];
  let selectedGoals: GoalId[] = [];
  let personalNote = '';
  let assessmentCompleted = false;

  const assessmentPath = `users/${uid}/assessments/latest`;
  try {
    const aSnap = await getDoc(doc(db, 'users', uid, 'assessments', 'latest'));
    if (aSnap.exists()) {
      const aData = aSnap.data();
      assessmentCompleted = true;
      try {
        answers = typeof aData.answers === 'string' ? (JSON.parse(aData.answers) as AssessmentAnswers) : {};
      } catch {
        answers = {};
      }
      activeAreas = Array.isArray(aData.activeAreas) ? (aData.activeAreas as SupportAreaId[]) : [];
      removedAreas = Array.isArray(aData.removedAreas) ? (aData.removedAreas as SupportAreaId[]) : [];
      selectedGoals = Array.isArray(aData.selectedGoals) ? (aData.selectedGoals as GoalId[]) : [];
      personalNote = typeof aData.personalNote === 'string' ? aData.personalNote : '';
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, assessmentPath);
  }

  const today = todayDateKey();

  const actionPath = `users/${uid}/actionItems`;
  let actionItems: ActionPlanItem[] = [];
  try {
    const q = query(collection(db, 'users', uid, 'actionItems'), where('ownerId', '==', uid), limit(50));
    const snaps = await getDocs(q);
    actionItems = snaps.docs.map((d) => {
      const data = d.data();
      const lastDate = typeof data.lastCompletedDate === 'string' ? data.lastCompletedDate : '';
      return {
        id: d.id,
        ownerId: uid,
        strategyId: String(data.strategyId || ''),
        title: String(data.title || ''),
        areaId: data.areaId as SupportAreaId,
        durationLabel: String(data.durationLabel || '5 min'),
        active: Boolean(data.active),
        completedToday: lastDate === today ? Boolean(data.completedToday) : false,
        lastCompletedDate: lastDate,
        timesCompleted: Number(data.timesCompleted || 0),
        usefulness: (data.usefulness as UsefulnessRating) || 'unrated',
        reflectionNote: String(data.reflectionNote || ''),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, actionPath);
  }

  const checkInsPath = `users/${uid}/checkIns`;
  let checkIns: MoodCheckIn[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'checkIns'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snaps = await getDocs(q);
    checkIns = snaps.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: uid,
        dateKey: String(data.dateKey || ''),
        moodRating: Number(data.moodRating || 3),
        stressLevel: Number(data.stressLevel || 3),
        energyLevel: Number(data.energyLevel || 3),
        sleepQuality: Number(data.sleepQuality || 3),
        moodLabel: String(data.moodLabel || 'Steady'),
        note: String(data.note || ''),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, checkInsPath);
  }

  const reflectionsPath = `users/${uid}/reflections`;
  let reflections: WeeklyReflection[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'reflections'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snaps = await getDocs(q);
    reflections = snaps.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: uid,
        weekLabel: String(data.weekLabel || ''),
        whatHelped: String(data.whatHelped || ''),
        challengesNoticed: String(data.challengesNoticed || ''),
        planAdjustment: String(data.planAdjustment || ''),
        overallShift: (data.overallShift as WeeklyReflection['overallShift']) || 'steady',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, reflectionsPath);
  }

  const goalsPath = `users/${uid}/goals`;
  let goals: PersonalGoal[] = [];
  try {
    const q = query(collection(db, 'users', uid, 'goals'), where('ownerId', '==', uid), limit(50));
    const snaps = await getDocs(q);
    goals = snaps.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: uid,
        title: String(data.title || ''),
        areaId: (data.areaId as SupportAreaId) || 'thriving_growth',
        stepNote: String(data.stepNote || ''),
        status: (data.status as PersonalGoal['status']) || 'in_progress',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, goalsPath);
  }

  const remindersPath = `users/${uid}/reminders`;
  let reminders: WellnessReminder[] = [];
  try {
    const q = query(collection(db, 'users', uid, 'reminders'), where('ownerId', '==', uid), limit(30));
    const snaps = await getDocs(q);
    reminders = snaps.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: uid,
        title: String(data.title || ''),
        timeLabel: String(data.timeLabel || '09:00'),
        cadence: (data.cadence as WellnessReminder['cadence']) || 'daily',
        enabled: Boolean(data.enabled),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, remindersPath);
  }

  return {
    profile,
    answers,
    activeAreas,
    removedAreas,
    selectedGoals,
    personalNote,
    assessmentCompleted,
    actionItems,
    checkIns,
    reflections,
    goals,
    reminders,
  };
}

export async function upsertCloudProfile(
  uid: string,
  profile: {
    displayName: string;
    ageGroup: AgeGroup;
    privacyConsentAccepted: boolean;
    shareContextWithAI: boolean;
    theme: ThemeMode;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const existing = await getDoc(ref);
    const safeName = clampString(profile.displayName || 'Member', 80) || 'Member';
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        displayName: safeName,
        ageGroup: profile.ageGroup,
        privacyConsentAccepted: Boolean(profile.privacyConsentAccepted),
        shareContextWithAI: Boolean(profile.shareContextWithAI),
        theme: profile.theme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeName,
        ageGroup: profile.ageGroup,
        privacyConsentAccepted: Boolean(profile.privacyConsentAccepted),
        shareContextWithAI: Boolean(profile.shareContextWithAI),
        theme: profile.theme,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveCloudAssessment(
  uid: string,
  payload: {
    answers: AssessmentAnswers;
    activeAreas: SupportAreaId[];
    removedAreas: SupportAreaId[];
    selectedGoals: GoalId[];
    personalNote: string;
  }
): Promise<void> {
  const path = `users/${uid}/assessments/latest`;
  const ref = doc(db, 'users', uid, 'assessments', 'latest');
  const serializedAnswers = JSON.stringify(payload.answers || {}).slice(0, 23800);
  const activeAreas = payload.activeAreas.slice(0, 10);
  const removedAreas = payload.removedAreas.slice(0, 10);
  const selectedGoals = payload.selectedGoals.slice(0, 10);
  const personalNote = clampString(payload.personalNote, 1200);

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        answers: serializedAnswers,
        activeAreas,
        removedAreas,
        selectedGoals,
        personalNote,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        answers: serializedAnswers,
        activeAreas,
        removedAreas,
        selectedGoals,
        personalNote,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveCloudActionItem(uid: string, item: ActionPlanItem): Promise<void> {
  const path = `users/${uid}/actionItems/${item.id}`;
  const ref = doc(db, 'users', uid, 'actionItems', item.id);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        strategyId: clampString(item.strategyId, 80),
        title: clampString(item.title, 140),
        areaId: clampString(item.areaId, 60),
        durationLabel: clampString(item.durationLabel, 40),
        active: Boolean(item.active),
        completedToday: Boolean(item.completedToday),
        lastCompletedDate: clampString(item.lastCompletedDate, 20),
        timesCompleted: Math.max(0, Math.min(100000, Math.round(item.timesCompleted))),
        usefulness: item.usefulness,
        reflectionNote: clampString(item.reflectionNote, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        active: Boolean(item.active),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateCloudActionCompletion(
  uid: string,
  itemId: string,
  completedToday: boolean,
  lastCompletedDate: string,
  timesCompleted: number
): Promise<void> {
  const path = `users/${uid}/actionItems/${itemId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'actionItems', itemId), {
      completedToday,
      lastCompletedDate: clampString(lastCompletedDate, 20),
      timesCompleted: Math.max(0, Math.min(100000, Math.round(timesCompleted))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateCloudActionUsefulness(
  uid: string,
  itemId: string,
  usefulness: UsefulnessRating,
  reflectionNote: string
): Promise<void> {
  const path = `users/${uid}/actionItems/${itemId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'actionItems', itemId), {
      usefulness,
      reflectionNote: clampString(reflectionNote, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateCloudActionActive(uid: string, itemId: string, active: boolean): Promise<void> {
  const path = `users/${uid}/actionItems/${itemId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'actionItems', itemId), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function addCloudCheckIn(uid: string, checkIn: MoodCheckIn): Promise<void> {
  const path = `users/${uid}/checkIns/${checkIn.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'checkIns', checkIn.id), {
      ownerId: uid,
      dateKey: clampString(checkIn.dateKey, 20),
      moodRating: Math.max(1, Math.min(5, Math.round(checkIn.moodRating))),
      stressLevel: Math.max(1, Math.min(5, Math.round(checkIn.stressLevel))),
      energyLevel: Math.max(1, Math.min(5, Math.round(checkIn.energyLevel))),
      sleepQuality: Math.max(1, Math.min(5, Math.round(checkIn.sleepQuality))),
      moodLabel: clampString(checkIn.moodLabel, 40) || 'Steady',
      note: clampString(checkIn.note, 800),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function addCloudReflection(uid: string, refItem: WeeklyReflection): Promise<void> {
  const path = `users/${uid}/reflections/${refItem.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'reflections', refItem.id), {
      ownerId: uid,
      weekLabel: clampString(refItem.weekLabel, 60) || 'This week',
      whatHelped: clampString(refItem.whatHelped, 1200),
      challengesNoticed: clampString(refItem.challengesNoticed, 1200),
      planAdjustment: clampString(refItem.planAdjustment, 1200),
      overallShift: refItem.overallShift,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveCloudGoal(uid: string, goal: PersonalGoal, isNew: boolean): Promise<void> {
  const path = `users/${uid}/goals/${goal.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid, 'goals', goal.id), {
        ownerId: uid,
        title: clampString(goal.title, 140),
        areaId: clampString(goal.areaId, 60),
        stepNote: clampString(goal.stepNote, 500),
        status: goal.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'goals', goal.id), {
        title: clampString(goal.title, 140),
        areaId: clampString(goal.areaId, 60),
        stepNote: clampString(goal.stepNote, 500),
        status: goal.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudGoal(uid: string, goalId: string): Promise<void> {
  const path = `users/${uid}/goals/${goalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'goals', goalId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCloudReminder(
  uid: string,
  reminder: WellnessReminder,
  isNew: boolean
): Promise<void> {
  const path = `users/${uid}/reminders/${reminder.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid, 'reminders', reminder.id), {
        ownerId: uid,
        title: clampString(reminder.title, 120),
        timeLabel: clampString(reminder.timeLabel, 20),
        cadence: reminder.cadence,
        enabled: Boolean(reminder.enabled),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'reminders', reminder.id), {
        title: clampString(reminder.title, 120),
        timeLabel: clampString(reminder.timeLabel, 20),
        cadence: reminder.cadence,
        enabled: Boolean(reminder.enabled),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudReminder(uid: string, reminderId: string): Promise<void> {
  const path = `users/${uid}/reminders/${reminderId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reminders', reminderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function deleteCloudWorkspace(uid: string): Promise<void> {
  const subcollections = ['assessments', 'actionItems', 'checkIns', 'reflections', 'goals', 'reminders'];
  for (const sub of subcollections) {
    const subPath = `users/${uid}/${sub}`;
    try {
      const q = query(collection(db, 'users', uid, sub), where('ownerId', '==', uid), limit(50));
      const snaps = await getDocs(q);
      for (const d of snaps.docs) {
        await deleteDoc(d.ref);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, subPath);
    }
  }
  const profilePath = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, profilePath);
  }
}

export function exportWorkspaceJson(state: WorkspaceState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mindspace-personal-export-${todayDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
