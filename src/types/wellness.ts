export type AgeGroup = 'teen' | 'adult' | 'prefer_not_to_say';
export type ThemeMode = 'light' | 'dark';
export type StorageMode = 'local' | 'cloud';

export type SupportAreaId =
  | 'attention'
  | 'anxiety'
  | 'ocd_patterns'
  | 'low_mood'
  | 'self_esteem'
  | 'stress_burnout'
  | 'sleep'
  | 'relationships'
  | 'life_uncertainty'
  | 'thriving_growth';

export type GoalId =
  | 'concentration'
  | 'emotional_stability'
  | 'confidence'
  | 'better_sleep'
  | 'less_overthinking'
  | 'productivity'
  | 'relationships'
  | 'self_understanding'
  | 'personal_growth'
  | 'maintain_wellbeing';

export type UsefulnessRating =
  | 'unrated'
  | 'helped_a_lot'
  | 'somewhat_helpful'
  | 'not_right_for_me';

export type ExerciseToolId =
  | 'task_breakdown'
  | 'worry_container'
  | 'urge_delay'
  | 'behavioral_activation'
  | 'sleep_wind_down'
  | 'paced_breathing'
  | 'boundary_script';

export interface UserProfile {
  uid: string;
  displayName: string;
  ageGroup: AgeGroup;
  privacyConsentAccepted: boolean;
  shareContextWithAI: boolean;
  theme: ThemeMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AssessmentAnswers {
  // A. General well-being
  generalFeeling?: string; // happy, neutral, overwhelmed, exhausted, disconnected, unsettled
  lifeSatisfaction?: number; // 1-5
  routineControl?: number; // 1-5
  currentStress?: number; // 1-5
  energyMotivation?: number; // 1-5

  // B. Attention & executive functioning
  attentionItems?: string[]; // none, concentration, distractible, finishing, forgetting, procrastination, organizing, restlessness, starting_tasks
  attentionFrequency?: string;
  attentionDuration?: string;
  attentionInterference?: number; // 1-4

  // C. Anxiety & overthinking
  anxietyItems?: string[]; // none, worrying, mistakes, overthinking, relaxing, tension, future_fear, social_anxiety, reassurance
  anxietyFrequency?: string;
  anxietyDuration?: string;
  anxietyInterference?: number;

  // D. OCD-related experiences
  ocdItems?: string[]; // none, intrusive_thoughts, checking, mental_rituals, repeat_actions, not_just_right
  ocdDistress?: number; // 1-4
  ocdInterference?: number; // 1-4

  // E. Mood & emotional well-being
  moodItems?: string[]; // none, sadness, loss_interest, hopelessness, emotional_exhaustion, irritability, low_happiness, worthlessness, functioning_change
  moodDuration?: string;
  moodInterference?: number;

  // F. Self-esteem & personal confidence
  esteemItems?: string[]; // none, negative_selftalk, comparing, fear_judgment, compliments, inadequacy, boundaries, low_confidence
  esteemInterference?: number;

  // G. Stress & burnout
  stressItems?: string[]; // none, academic_work, family_relationship, overwhelmed, exhaustion, switching_off, managing_responsibilities
  stressIntensity?: number; // 1-4

  // H. Sleep & physical routine
  sleepItems?: string[]; // none, falling_asleep, waking_up, irregular_schedule, screen_time, daytime_tired, routine_consistency
  sleepDuration?: string;
  sleepInterference?: number;

  // I. Relationships & social well-being
  relationshipItems?: string[]; // none, loneliness, communication, relationship_stress, expressing_emotions, fear_rejection, asking_help
  relationshipInterference?: number;

  // J. Personal goals & reflection
  uncertaintyFlag?: boolean;
  selectedGoals?: GoalId[];
  personalNote?: string;
}

export interface InterpretedArea {
  areaId: SupportAreaId;
  title: string;
  cautiousSubtitle: string;
  severityLevel: 'mild' | 'moderate' | 'elevated' | 'strength';
  whatYouReported: string[];
  patternsSuggested: string;
  everydayImpact: string;
  selfHelpApproaches: string[];
  professionalResources: string;
  nonDiagnosticNote: string;
}

export interface AssessmentInterpretation {
  overallProfileType: 'thriving' | 'general_stress' | 'focused' | 'overlapping' | 'uncertain';
  headline: string;
  summary: string;
  safeguardingAlert: boolean;
  detectedAreas: InterpretedArea[];
  recommendedStrategyIds: string[];
}

export interface ActionPlanItem {
  id: string;
  ownerId: string;
  strategyId: string;
  title: string;
  areaId: SupportAreaId;
  durationLabel: string;
  active: boolean;
  completedToday: boolean;
  lastCompletedDate: string;
  timesCompleted: number;
  usefulness: UsefulnessRating;
  reflectionNote: string;
}

export interface StrategyDefinition {
  id: string;
  areaId: SupportAreaId;
  title: string;
  durationLabel: string;
  whySuggested: string;
  intendedToHelpWith: string;
  howToComplete: string[];
  reflectionPrompt: string;
  toolId?: ExerciseToolId;
}

export interface MoodCheckIn {
  id: string;
  ownerId: string;
  dateKey: string;
  moodRating: number;
  stressLevel: number;
  energyLevel: number;
  sleepQuality: number;
  moodLabel: string;
  note: string;
  createdAtIso?: string;
}

export interface WeeklyReflection {
  id: string;
  ownerId: string;
  weekLabel: string;
  whatHelped: string;
  challengesNoticed: string;
  planAdjustment: string;
  overallShift: 'improving' | 'steady' | 'fluctuating' | 'harder_week';
  createdAtIso?: string;
}

export interface PersonalGoal {
  id: string;
  ownerId: string;
  title: string;
  areaId: SupportAreaId;
  stepNote: string;
  status: 'in_progress' | 'practicing' | 'achieved' | 'paused';
}

export interface WellnessReminder {
  id: string;
  ownerId: string;
  title: string;
  timeLabel: string;
  cadence: 'daily' | 'weekdays' | 'weekends' | 'weekly';
  enabled: boolean;
}

export interface LearningArticle {
  id: string;
  areaId: SupportAreaId;
  title: string;
  readTime: string;
  summary: string;
  keyUnderstanding: string[];
  practicalShift: string;
  careBoundary: string;
  suggestedStrategyId: string;
}

export interface CompanionChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface WorkspaceState {
  profile: UserProfile;
  answers: AssessmentAnswers | null;
  activeAreas: SupportAreaId[];
  removedAreas: SupportAreaId[];
  selectedGoals: GoalId[];
  personalNote: string;
  assessmentCompleted: boolean;
  actionItems: ActionPlanItem[];
  checkIns: MoodCheckIn[];
  reflections: WeeklyReflection[];
  goals: PersonalGoal[];
  reminders: WellnessReminder[];
}
