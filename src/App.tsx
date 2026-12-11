import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { auth, googleProvider } from './firebase';
import {
  ActionPlanItem,
  AgeGroup,
  AssessmentAnswers,
  ExerciseToolId,
  GoalId,
  MoodCheckIn,
  PersonalGoal,
  SupportAreaId,
  UsefulnessRating,
  WeeklyReflection,
  WellnessReminder,
  WorkspaceState,
} from './types/wellness';
import { interpretAssessment } from './utils/assessmentEngine';
import { STRATEGIES } from './data/supportContent';
import {
  addCloudCheckIn,
  addCloudReflection,
  buildActionItemsFromStrategies,
  clearLocalWorkspace,
  createDefaultWorkspace,
  deleteCloudGoal,
  deleteCloudReminder,
  deleteCloudWorkspace,
  loadCloudWorkspace,
  loadLocalWorkspace,
  saveCloudActionItem,
  saveCloudAssessment,
  saveCloudGoal,
  saveCloudReminder,
  saveLocalWorkspace,
  todayDateKey,
  updateCloudActionActive,
  updateCloudActionCompletion,
  updateCloudActionUsefulness,
  upsertCloudProfile,
} from './services/persistence';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, Header } from './components/Header';
import { WelcomeView } from './components/WelcomeView';
import { AssessmentFlow } from './components/AssessmentFlow';
import { ResultsView } from './components/ResultsView';
import { DashboardView } from './components/DashboardView';
import { InteractiveToolsView } from './components/InteractiveToolsView';
import { LearningLibraryView } from './components/LearningLibraryView';
import { CompanionView } from './components/CompanionView';
import { PrivacyView } from './components/PrivacyView';
import { CrisisSupportModal } from './components/CrisisSupportModal';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function MindSpaceApp() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
console.log("here")
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadLocalWorkspace());
  const [currentView, setCurrentView] = useState<AppView>('welcome');
  const [activeTool, setActiveTool] = useState<ExerciseToolId>('task_breakdown');
  const [crisisModalOpen, setCrisisModalOpen] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    const isDark = workspace.profile.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [workspace.profile.theme]);

  // Persist local workspace whenever in anonymous mode
  useEffect(() => {
    if (!firebaseUser) {
      saveLocalWorkspace(workspace);
    }
  }, [workspace, firebaseUser]);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const loaded = await loadCloudWorkspace(
            user.uid,
            user.displayName || user.email?.split('@')[0] || 'Member'
          );
          if (!loaded.assessmentCompleted && !loaded.profile.privacyConsentAccepted) {
            // Ensure profile doc exists in Firestore for Master Gate
            await upsertCloudProfile(user.uid, {
              displayName: loaded.profile.displayName,
              ageGroup: loaded.profile.ageGroup,
              privacyConsentAccepted: true,
              shareContextWithAI: loaded.profile.shareContextWithAI,
              theme: loaded.profile.theme,
            });
          }
          setWorkspace(loaded);
        } catch (err) {
          console.error('Failed loading cloud workspace:', err);
          setNotice('Signed in, though some cloud records could not load yet.');
        }
      } else {
        setWorkspace(loadLocalWorkspace());
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const interpretation = useMemo(() => {
    return interpretAssessment(workspace.answers || {});
  }, [workspace.answers]);

  const hasLocalDataToImport = useMemo(() => {
    const local = loadLocalWorkspace();
    return Boolean(local.assessmentCompleted || local.checkIns.length > 0 || local.goals.length > 0);
  }, [firebaseUser]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const handleSignInGoogle = async () => {
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      await upsertCloudProfile(u.uid, {
        displayName: u.displayName || u.email?.split('@')[0] || 'Member',
        ageGroup: workspace.profile.ageGroup,
        privacyConsentAccepted: true,
        shareContextWithAI: workspace.profile.shareContextWithAI,
        theme: workspace.profile.theme,
      });
      showNotice('Signed in securely with Google.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      showNotice(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setWorkspace(loadLocalWorkspace());
      showNotice('Signed out. Switched back to anonymous browser mode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleImportLocalToCloud = async () => {
    if (!firebaseUser) return;
    const local = loadLocalWorkspace();
    const uid = firebaseUser.uid;
    try {
      await upsertCloudProfile(uid, {
        displayName: local.profile.displayName || workspace.profile.displayName,
        ageGroup: local.profile.ageGroup,
        privacyConsentAccepted: true,
        shareContextWithAI: local.profile.shareContextWithAI,
        theme: local.profile.theme,
      });
      if (local.assessmentCompleted && local.answers) {
        await saveCloudAssessment(uid, {
          answers: local.answers,
          activeAreas: local.activeAreas,
          removedAreas: local.removedAreas,
          selectedGoals: local.selectedGoals,
          personalNote: local.personalNote,
        });
      }
      for (const item of local.actionItems.slice(0, 12)) {
        await saveCloudActionItem(uid, { ...item, ownerId: uid });
      }
      for (const ci of local.checkIns.slice(0, 15)) {
        await addCloudCheckIn(uid, { ...ci, ownerId: uid });
      }
      for (const g of local.goals.slice(0, 15)) {
        await saveCloudGoal(uid, { ...g, ownerId: uid }, true);
      }
      for (const r of local.reminders.slice(0, 10)) {
        await saveCloudReminder(uid, { ...r, ownerId: uid }, true);
      }
      const reloaded = await loadCloudWorkspace(uid, workspace.profile.displayName);
      setWorkspace(reloaded);
      clearLocalWorkspace();
      showNotice('Your local session has been imported into your private cloud account.');
    } catch (err) {
      console.error(err);
      showNotice('Could not finish importing local records.');
    }
  };

  const updateProfileField = async (patch: Partial<WorkspaceState['profile']>) => {
    const nextProfile = { ...workspace.profile, ...patch, privacyConsentAccepted: true };
    setWorkspace((prev) => ({ ...prev, profile: nextProfile }));
    if (firebaseUser) {
      await upsertCloudProfile(firebaseUser.uid, {
        displayName: nextProfile.displayName,
        ageGroup: nextProfile.ageGroup,
        privacyConsentAccepted: nextProfile.privacyConsentAccepted,
        shareContextWithAI: nextProfile.shareContextWithAI,
        theme: nextProfile.theme,
      });
    }
  };

  const handleAssessmentComplete = async (answers: AssessmentAnswers) => {
    const result = interpretAssessment(answers);
    const activeAreas = result.detectedAreas.map((a) => a.areaId);
    const selectedGoals = (answers.selectedGoals || []).slice(0, 10);
    const personalNote = (answers.personalNote || '').trim();
    const ownerId = firebaseUser ? firebaseUser.uid : workspace.profile.uid;

    const starterItems = buildActionItemsFromStrategies(
      result.recommendedStrategyIds,
      ownerId
    );

    // Preserve any existing items user previously kept, activating recommended starters
    const mergedMap = new Map<string, ActionPlanItem>();
    for (const old of workspace.actionItems) {
      mergedMap.set(old.strategyId, { ...old, active: false });
    }
    for (const starter of starterItems) {
      const existing = mergedMap.get(starter.strategyId);
      mergedMap.set(
        starter.strategyId,
        existing ? { ...existing, active: true } : starter
      );
    }
    const mergedItems = Array.from(mergedMap.values());

    setWorkspace((prev) => ({
      ...prev,
      answers,
      activeAreas,
      removedAreas: [],
      selectedGoals,
      personalNote,
      assessmentCompleted: true,
      actionItems: mergedItems,
    }));

    setCurrentView('results');

    if (firebaseUser) {
      const uid = firebaseUser.uid;
      await upsertCloudProfile(uid, {
        displayName: workspace.profile.displayName,
        ageGroup: workspace.profile.ageGroup,
        privacyConsentAccepted: true,
        shareContextWithAI: workspace.profile.shareContextWithAI,
        theme: workspace.profile.theme,
      });
      await saveCloudAssessment(uid, {
        answers,
        activeAreas,
        removedAreas: [],
        selectedGoals,
        personalNote,
      });
      for (const item of mergedItems) {
        await saveCloudActionItem(uid, item);
      }
    }
  };

  const handleUpdateAreas = async (nextAreas: SupportAreaId[]) => {
    const removed = (workspace.activeAreas || []).filter((a) => !nextAreas.includes(a));
    const nextRemoved = Array.from(new Set([...workspace.removedAreas, ...removed])).slice(0, 10);
    setWorkspace((prev) => ({
      ...prev,
      activeAreas: nextAreas,
      removedAreas: nextRemoved,
    }));
    if (firebaseUser && workspace.answers) {
      await saveCloudAssessment(firebaseUser.uid, {
        answers: workspace.answers,
        activeAreas: nextAreas,
        removedAreas: nextRemoved,
        selectedGoals: workspace.selectedGoals,
        personalNote: workspace.personalNote,
      });
    }
  };

  const handleUpdateGoals = async (nextGoals: GoalId[]) => {
    setWorkspace((prev) => ({ ...prev, selectedGoals: nextGoals }));
    if (firebaseUser && workspace.answers) {
      await saveCloudAssessment(firebaseUser.uid, {
        answers: workspace.answers,
        activeAreas: workspace.activeAreas,
        removedAreas: workspace.removedAreas,
        selectedGoals: nextGoals,
        personalNote: workspace.personalNote,
      });
    }
  };

  const handleUpdateNote = async (note: string) => {
    setWorkspace((prev) => ({ ...prev, personalNote: note }));
    if (firebaseUser && workspace.answers) {
      await saveCloudAssessment(firebaseUser.uid, {
        answers: workspace.answers,
        activeAreas: workspace.activeAreas,
        removedAreas: workspace.removedAreas,
        selectedGoals: workspace.selectedGoals,
        personalNote: note,
      });
    }
  };

  const handleConfirmResultsToDashboard = async () => {
    // Ensure at least 2-3 active strategies match user's edited areas
    const ownerId = firebaseUser ? firebaseUser.uid : workspace.profile.uid;
    const areaSet = new Set(workspace.activeAreas);
    const matchingStrategies = STRATEGIES.filter((s) => areaSet.has(s.areaId));

    let nextItems = [...workspace.actionItems];
    if (nextItems.filter((i) => i.active).length === 0) {
      const picks = (matchingStrategies.length > 0 ? matchingStrategies : STRATEGIES).slice(0, 3);
      const created = buildActionItemsFromStrategies(
        picks.map((p) => p.id),
        ownerId
      );
      nextItems = created;
      setWorkspace((prev) => ({ ...prev, actionItems: created }));
      if (firebaseUser) {
        for (const item of created) {
          await saveCloudActionItem(firebaseUser.uid, item);
        }
      }
    }
    setCurrentView('dashboard');
  };

  const handleToggleActionDone = async (itemId: string) => {
    const today = todayDateKey();
    const target = workspace.actionItems.find((i) => i.id === itemId);
    if (!target) return;

    const nextDone = !target.completedToday;
    const nextCount = nextDone
      ? target.timesCompleted + 1
      : Math.max(0, target.timesCompleted - 1);

    setWorkspace((prev) => ({
      ...prev,
      actionItems: prev.actionItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              completedToday: nextDone,
              lastCompletedDate: nextDone ? today : item.lastCompletedDate,
              timesCompleted: nextCount,
            }
          : item
      ),
    }));

    if (firebaseUser) {
      await updateCloudActionCompletion(
        firebaseUser.uid,
        itemId,
        nextDone,
        nextDone ? today : target.lastCompletedDate,
        nextCount
      );
    }
  };

  const handleRateAction = async (
    itemId: string,
    rating: UsefulnessRating,
    note: string
  ) => {
    setWorkspace((prev) => ({
      ...prev,
      actionItems: prev.actionItems.map((item) =>
        item.id === itemId ? { ...item, usefulness: rating, reflectionNote: note } : item
      ),
    }));
    if (firebaseUser) {
      await updateCloudActionUsefulness(firebaseUser.uid, itemId, rating, note);
    }
  };

  const handleToggleActionActive = async (strategyId: string) => {
    const ownerId = firebaseUser ? firebaseUser.uid : workspace.profile.uid;
    const existing = workspace.actionItems.find((i) => i.strategyId === strategyId);
    if (existing) {
      const nextActive = !existing.active;
      setWorkspace((prev) => ({
        ...prev,
        actionItems: prev.actionItems.map((i) =>
          i.strategyId === strategyId ? { ...i, active: nextActive } : i
        ),
      }));
      if (firebaseUser) {
        await updateCloudActionActive(firebaseUser.uid, existing.id, nextActive);
      }
    } else {
      const created = buildActionItemsFromStrategies([strategyId], ownerId)[0];
      if (!created) return;
      setWorkspace((prev) => ({
        ...prev,
        actionItems: [...prev.actionItems, created],
      }));
      if (firebaseUser) {
        await saveCloudActionItem(firebaseUser.uid, created);
      }
    }
  };

  const handleAddStrategyToPlan = async (strategyId: string) => {
    const existing = workspace.actionItems.find((i) => i.strategyId === strategyId);
    if (existing?.active) return;
    await handleToggleActionActive(strategyId);
    showNotice('Added practice to your daily action plan.');
  };

  const handleAddCheckIn = async (entry: Omit<MoodCheckIn, 'id' | 'ownerId' | 'dateKey'>) => {
    const ownerId = firebaseUser ? firebaseUser.uid : workspace.profile.uid;
    const newItem: MoodCheckIn = {
      ...entry,
      id: makeId('ci'),
      ownerId,
      dateKey: todayDateKey(),
    };
    setWorkspace((prev) => ({
      ...prev,
      checkIns: [newItem, ...prev.checkIns].slice(0, 50),
    }));
    if (firebaseUser) {
      await addCloudCheckIn(firebaseUser.uid, newItem);
    }
  };

  const handleAddReflection = async (entry: Omit<WeeklyReflection, 'id' | 'ownerId'>) => {
    const ownerId = firebaseUser ? firebaseUser.uid : workspace.profile.uid;
    const newRef: WeeklyReflection = {
      ...entry,
      id: makeId('ref'),
      ownerId,
    };
    setWorkspace((prev) => ({
      ...prev,
      reflections: [newRef, ...prev.reflections],
    }));
    if (firebaseUser) {
      await addCloudReflection(firebaseUser.uid, newRef);
    }
  };

  const handleAddGoal = async (title: string, areaId: SupportAreaId, stepNote: string) => {
    const ownerId = firebaseUser ? firebaseUser.uid : workspace.profile.uid;
    const newGoal: PersonalGoal = {
      id: makeId('goal'),
      ownerId,
      title,
      areaId,
      stepNote,
      status: 'in_progress',
    };
    setWorkspace((prev) => ({
      ...prev,
      goals: [newGoal, ...prev.goals],
    }));
    if (firebaseUser) {
      await saveCloudGoal(firebaseUser.uid, newGoal, true);
    }
  };

  const handleUpdateGoalStatus = async (goalId: string, status: PersonalGoal['status']) => {
    const target = workspace.goals.find((g) => g.id === goalId);
    if (!target) return;
    const updated = { ...target, status };
    setWorkspace((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? updated : g)),
    }));
    if (firebaseUser) {
      await saveCloudGoal(firebaseUser.uid, updated, false);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
    if (firebaseUser) {
      await deleteCloudGoal(firebaseUser.uid, goalId);
    }
  };

  const handleAddReminder = async (
    title: string,
    timeLabel: string,
    cadence: WellnessReminder['cadence']
  ) => {
    const ownerId = firebaseUser ? firebaseUser.uid : workspace.profile.uid;
    const newRem: WellnessReminder = {
      id: makeId('rem'),
      ownerId,
      title,
      timeLabel,
      cadence,
      enabled: true,
    };
    setWorkspace((prev) => ({
      ...prev,
      reminders: [...prev.reminders, newRem],
    }));
    if (firebaseUser) {
      await saveCloudReminder(firebaseUser.uid, newRem, true);
    }
  };

  const handleToggleReminder = async (reminderId: string) => {
    const target = workspace.reminders.find((r) => r.id === reminderId);
    if (!target) return;
    const updated = { ...target, enabled: !target.enabled };
    setWorkspace((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === reminderId ? updated : r)),
    }));
    if (firebaseUser) {
      await saveCloudReminder(firebaseUser.uid, updated, false);
    }
  };

  const handleDeleteReminder = async (reminderId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== reminderId),
    }));
    if (firebaseUser) {
      await deleteCloudReminder(firebaseUser.uid, reminderId);
    }
  };

  const handleDeleteAllData = async () => {
    if (firebaseUser) {
      await deleteCloudWorkspace(firebaseUser.uid);
    }
    clearLocalWorkspace();
    setWorkspace(
      createDefaultWorkspace(
        firebaseUser?.uid || 'local_guest',
        firebaseUser?.displayName || 'Guest'
      )
    );
    setCurrentView('welcome');
    showNotice('All personal wellness data has been permanently erased.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9F8] dark:bg-[#0E1416]">
        <p className="text-sm text-[#4C5B5E] dark:text-[#9AAAB0]">Preparing your quiet workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#172022] dark:bg-[#0E1416] dark:text-[#EDF2F3] transition-colors">
      <Header
        currentView={currentView}
        onNavigate={(v) => setCurrentView(v)}
        isSignedIn={Boolean(firebaseUser)}
        displayName={workspace.profile.displayName}
      />

      {notice && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-[#ECF4F1] dark:bg-[#132925] border border-[#C6DCD5] dark:border-[#244941] rounded-xl px-4 py-2.5 text-xs text-[#172022] dark:text-[#EDF2F3] flex items-center justify-between gap-3">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="font-medium text-[#1F5E52] dark:text-[#4DA693]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentView === 'welcome' && (
              <WelcomeView
                ageGroup={workspace.profile.ageGroup}
                onChangeAgeGroup={(age: AgeGroup) => void updateProfileField({ ageGroup: age })}
                theme={workspace.profile.theme}
                onToggleTheme={() =>
                  void updateProfileField({
                    theme: workspace.profile.theme === 'dark' ? 'light' : 'dark',
                  })
                }
                hasExistingAssessment={workspace.assessmentCompleted}
                isSignedIn={Boolean(firebaseUser)}
                onStartAssessment={() => setCurrentView('assessment')}
                onExploreWorkspace={() => setCurrentView('dashboard')}
                onViewResults={() => setCurrentView('results')}
                onSignInGoogle={() => void handleSignInGoogle()}
                onOpenCrisisSupport={() => setCrisisModalOpen(true)}
                authBusy={authBusy}
              />
            )}

            {currentView === 'assessment' && (
              <AssessmentFlow
                initialAnswers={workspace.answers}
                ageGroup={workspace.profile.ageGroup}
                onComplete={(answers) => void handleAssessmentComplete(answers)}
                onCancelToDashboard={() => setCurrentView('dashboard')}
                onOpenCrisisSupport={() => setCrisisModalOpen(true)}
              />
            )}

            {currentView === 'results' && (
              <ResultsView
                interpretation={interpretation}
                activeAreas={workspace.activeAreas}
                selectedGoals={workspace.selectedGoals}
                personalNote={workspace.personalNote}
                ageGroup={workspace.profile.ageGroup}
                onUpdateAreas={(next) => void handleUpdateAreas(next)}
                onUpdateGoals={(next) => void handleUpdateGoals(next)}
                onUpdateNote={(note) => void handleUpdateNote(note)}
                onConfirmAndBuildPlan={() => void handleConfirmResultsToDashboard()}
                onRetakeAssessment={() => setCurrentView('assessment')}
                onOpenCrisisSupport={() => setCrisisModalOpen(true)}
              />
            )}

            {currentView === 'dashboard' && (
              <DashboardView
                workspace={workspace}
                onToggleActionDone={(id) => void handleToggleActionDone(id)}
                onRateAction={(id, r, n) => void handleRateAction(id, r, n)}
                onToggleActionActive={(sid) => void handleToggleActionActive(sid)}
                onAddCheckIn={(ci) => void handleAddCheckIn(ci)}
                onAddReflection={(refItem) => void handleAddReflection(refItem)}
                onAddGoal={(t, a, s) => void handleAddGoal(t, a, s)}
                onUpdateGoalStatus={(gid, st) => void handleUpdateGoalStatus(gid, st)}
                onDeleteGoal={(gid) => void handleDeleteGoal(gid)}
                onAddReminder={(t, tm, c) => void handleAddReminder(t, tm, c)}
                onToggleReminder={(rid) => void handleToggleReminder(rid)}
                onDeleteReminder={(rid) => void handleDeleteReminder(rid)}
                onOpenExercise={(tool) => {
                  setActiveTool(tool);
                  setCurrentView('exercises');
                }}
                onNavigateAssessment={() => setCurrentView('assessment')}
                onNavigateResults={() => setCurrentView('results')}
                onNavigateLearn={() => setCurrentView('learn')}
                onNavigateCompanion={() => setCurrentView('companion')}
                onOpenCrisisSupport={() => setCrisisModalOpen(true)}
              />
            )}

            {currentView === 'exercises' && (
              <InteractiveToolsView
                activeTool={activeTool}
                onSelectTool={(t) => setActiveTool(t)}
              />
            )}

            {currentView === 'learn' && (
              <LearningLibraryView
                activeAreas={workspace.activeAreas}
                activeStrategyIds={workspace.actionItems
                  .filter((i) => i.active)
                  .map((i) => i.strategyId)}
                onAddStrategyToPlan={(sid) => void handleAddStrategyToPlan(sid)}
              />
            )}

            {currentView === 'companion' && (
              <CompanionView
                workspace={workspace}
                onToggleShareContext={() =>
                  void updateProfileField({
                    shareContextWithAI: !workspace.profile.shareContextWithAI,
                  })
                }
                onOpenCrisisSupport={() => setCrisisModalOpen(true)}
              />
            )}

            {currentView === 'privacy' && (
              <PrivacyView
                workspace={workspace}
                isSignedIn={Boolean(firebaseUser)}
                userEmail={firebaseUser?.email || null}
                hasLocalDataToImport={hasLocalDataToImport}
                authBusy={authBusy}
                onSignInGoogle={() => void handleSignInGoogle()}
                onSignOut={() => void handleSignOut()}
                onImportLocalToCloud={() => void handleImportLocalToCloud()}
                onUpdateDisplayName={(name) => void updateProfileField({ displayName: name })}
                onChangeAgeGroup={(age) => void updateProfileField({ ageGroup: age })}
                onToggleShareContextAI={() =>
                  void updateProfileField({
                    shareContextWithAI: !workspace.profile.shareContextWithAI,
                  })
                }
                onToggleTheme={() =>
                  void updateProfileField({
                    theme: workspace.profile.theme === 'dark' ? 'light' : 'dark',
                  })
                }
                onDeleteAllData={handleDeleteAllData}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E2E8E5] dark:border-[#243035] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4C5B5E] dark:text-[#9AAAB0]">
          <p>
            MindSpace · Educational self-help workspace, not a medical diagnosis or crisis service.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setCrisisModalOpen(true)}
              className="hover:text-[#172022] dark:hover:text-[#EDF2F3] underline underline-offset-4"
            >
              Immediate Support
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('privacy')}
              className="hover:text-[#172022] dark:hover:text-[#EDF2F3] underline underline-offset-4"
            >
              Privacy &amp; Data Deletion
            </button>
            <button
              type="button"
              onClick={() =>
                void updateProfileField({
                  theme: workspace.profile.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="hover:text-[#172022] dark:hover:text-[#EDF2F3] underline underline-offset-4"
            >
              {workspace.profile.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </footer>

      <CrisisSupportModal
        open={crisisModalOpen}
        ageGroup={workspace.profile.ageGroup}
        onClose={() => setCrisisModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MindSpaceApp />
    </ErrorBoundary>
  );
}
