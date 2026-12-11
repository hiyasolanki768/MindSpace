import { AssessmentAnswers, GoalId } from '../types/wellness';

export type QuestionInputType = 'single_choice' | 'multi_choice' | 'scale' | 'text';

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
  exclusiveNone?: boolean;
}

export interface AssessmentStep {
  id: string;
  sectionCode: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';
  sectionTitle: string;
  field: keyof AssessmentAnswers;
  question: string;
  helperText?: string;
  type: QuestionInputType;
  options?: QuestionOption[];
  scaleLabels?: { min: string; max: string; minVal: number; maxVal: number };
  placeholder?: string;
  condition?: (answers: AssessmentAnswers) => boolean;
}

const hasActiveSelections = (arr?: string[]) =>
  Array.isArray(arr) && arr.length > 0 && !arr.includes('none');

export const ASSESSMENT_STEPS: AssessmentStep[] = [
  // A. General well-being
  {
    id: 'general_feeling',
    sectionCode: 'A',
    sectionTitle: 'General well-being',
    field: 'generalFeeling',
    question: 'Over the past couple of weeks, which word best describes how you have been feeling most often?',
    helperText: 'This is a starting point, not a label. Skip any question you prefer not to answer.',
    type: 'single_choice',
    options: [
      { value: 'happy', label: 'Mostly steady or content' },
      { value: 'neutral', label: 'Neutral — getting through the days' },
      { value: 'overwhelmed', label: 'Overwhelmed by demands or thoughts' },
      { value: 'exhausted', label: 'Mentally or physically exhausted' },
      { value: 'disconnected', label: 'Disconnected or numb' },
      { value: 'unsettled', label: 'Emotionally unsettled or on edge' },
    ],
  },
  {
    id: 'general_satisfaction_stress',
    sectionCode: 'A',
    sectionTitle: 'General well-being',
    field: 'lifeSatisfaction',
    question: 'How satisfied do you feel with your everyday life right now?',
    type: 'scale',
    scaleLabels: { min: 'Very unsatisfied', max: 'Very satisfied', minVal: 1, maxVal: 5 },
  },
  {
    id: 'general_routine_control',
    sectionCode: 'A',
    sectionTitle: 'General well-being',
    field: 'routineControl',
    question: 'How in control of your daily routine do you feel?',
    type: 'scale',
    scaleLabels: { min: 'Not in control', max: 'Very in control', minVal: 1, maxVal: 5 },
  },
  {
    id: 'general_stress',
    sectionCode: 'A',
    sectionTitle: 'General well-being',
    field: 'currentStress',
    question: 'How would you rate your overall stress level this week?',
    type: 'scale',
    scaleLabels: { min: 'Very low stress', max: 'Very high stress', minVal: 1, maxVal: 5 },
  },
  {
    id: 'general_energy',
    sectionCode: 'A',
    sectionTitle: 'General well-being',
    field: 'energyMotivation',
    question: 'How have your everyday energy and motivation felt lately?',
    type: 'scale',
    scaleLabels: { min: 'Depleted', max: 'Energized', minVal: 1, maxVal: 5 },
  },

  // B. Attention & executive functioning
  {
    id: 'attention_items',
    sectionCode: 'B',
    sectionTitle: 'Attention & focus',
    field: 'attentionItems',
    question: 'Do any of these attention or task-management experiences sound familiar?',
    helperText: 'These help identify practical focus tools. They do not diagnose ADHD or any condition.',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'concentration', label: 'Difficulty staying concentrated on reading or work' },
      { value: 'distractible', label: 'Getting pulled away easily by small distractions' },
      { value: 'starting_tasks', label: 'Feeling stuck trying to start tasks even when I want to' },
      { value: 'finishing', label: 'Starting several things but struggling to finish them' },
      { value: 'forgetting', label: 'Forgetting important appointments, items, or deadlines' },
      { value: 'procrastination', label: 'Putting off tasks until urgency takes over' },
      { value: 'organizing', label: 'Difficulty organizing steps, notes, or schedules' },
      { value: 'restlessness', label: 'Feeling mentally restless or acting before thinking' },
    ],
  },
  {
    id: 'attention_duration',
    sectionCode: 'B',
    sectionTitle: 'Attention & focus',
    field: 'attentionDuration',
    question: 'How long have these attention or task difficulties been part of your life?',
    type: 'single_choice',
    condition: (a) => hasActiveSelections(a.attentionItems),
    options: [
      { value: 'recent', label: 'Mostly recent (the last few weeks or months)' },
      { value: 'year_plus', label: 'Ongoing for a year or longer' },
      { value: 'lifelong', label: 'Since childhood or as long as I can remember' },
    ],
  },
  {
    id: 'attention_interference',
    sectionCode: 'B',
    sectionTitle: 'Attention & focus',
    field: 'attentionInterference',
    question: 'How much do these focus or organization challenges interfere with school, work, or daily life?',
    type: 'scale',
    condition: (a) => hasActiveSelections(a.attentionItems),
    scaleLabels: { min: 'Minimal interference', max: 'Strong daily interference', minVal: 1, maxVal: 4 },
  },

  // C. Anxiety & overthinking
  {
    id: 'anxiety_items',
    sectionCode: 'C',
    sectionTitle: 'Worry & overthinking',
    field: 'anxietyItems',
    question: 'Have you noticed any of these worry or tension patterns recently?',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'worrying', label: 'Persistent worrying that feels hard to pause' },
      { value: 'overthinking', label: 'Replaying conversations or overthinking decisions' },
      { value: 'mistakes', label: 'Strong fear of making mistakes or letting people down' },
      { value: 'relaxing', label: 'Difficulty physically relaxing even during downtime' },
      { value: 'tension', label: 'Physical tension (tight shoulders, racing heart, restless stomach)' },
      { value: 'future_fear', label: 'Dreading upcoming or uncertain situations' },
      { value: 'social_anxiety', label: 'Feeling intensely self-conscious in social or group settings' },
      { value: 'reassurance', label: 'Repeatedly asking others if things are okay' },
    ],
  },
  {
    id: 'anxiety_frequency',
    sectionCode: 'C',
    sectionTitle: 'Worry & overthinking',
    field: 'anxietyFrequency',
    question: 'How often do these worry or tension experiences show up?',
    type: 'single_choice',
    condition: (a) => hasActiveSelections(a.anxietyItems),
    options: [
      { value: 'occasionally', label: 'A few days a month' },
      { value: 'several_days', label: 'Several days a week' },
      { value: 'nearly_daily', label: 'Almost every day' },
    ],
  },
  {
    id: 'anxiety_interference',
    sectionCode: 'C',
    sectionTitle: 'Worry & overthinking',
    field: 'anxietyInterference',
    question: 'How much does worry or overthinking hold you back from daily activities or rest?',
    type: 'scale',
    condition: (a) => hasActiveSelections(a.anxietyItems),
    scaleLabels: { min: 'Barely affects me', max: 'Significantly holds me back', minVal: 1, maxVal: 4 },
  },

  // D. OCD-related experiences
  {
    id: 'ocd_items',
    sectionCode: 'D',
    sectionTitle: 'Repetitive thoughts & urges',
    field: 'ocdItems',
    question: 'Do you experience unwanted repetitive thoughts or urges to repeat actions until something feels settled?',
    helperText: 'Preferring neatness or high standards is NOT OCD. Select items below only if they feel unwanted, distressing, or hard to stop.',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'intrusive_thoughts', label: 'Unwanted, distressing thoughts or images that pop in repeatedly' },
      { value: 'checking', label: 'Checking locks, messages, appliances, or work repeatedly' },
      { value: 'mental_rituals', label: 'Silent mental rituals (counting, reviewing, or neutralizing thoughts)' },
      { value: 'repeat_actions', label: 'Feeling compelled to repeat actions until distress drops' },
      { value: 'not_just_right', label: 'Strong distress when something does not feel "just right"' },
    ],
  },
  {
    id: 'ocd_interference',
    sectionCode: 'D',
    sectionTitle: 'Repetitive thoughts & urges',
    field: 'ocdInterference',
    question: 'How much time or emotional energy do these repetitive thoughts or urges take out of your day?',
    type: 'scale',
    condition: (a) => hasActiveSelections(a.ocdItems),
    scaleLabels: { min: 'Very little time', max: 'Takes significant time / causes distress', minVal: 1, maxVal: 4 },
  },

  // E. Mood & emotional well-being
  {
    id: 'mood_items',
    sectionCode: 'E',
    sectionTitle: 'Mood & emotional balance',
    field: 'moodItems',
    question: 'Which of these emotional experiences have been present for you lately?',
    helperText: 'Answer only what feels comfortable to share.',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'sadness', label: 'Persistent sadness or heaviness' },
      { value: 'loss_interest', label: 'Losing interest in hobbies or things I usually enjoy' },
      { value: 'emotional_exhaustion', label: 'Feeling emotionally drained or flat' },
      { value: 'irritability', label: 'Unusual irritability or feeling easily frustrated' },
      { value: 'low_happiness', label: 'Difficulty feeling genuine happiness even during good moments' },
      { value: 'worthlessness', label: 'Harsh feelings of worthlessness or guilt' },
      { value: 'hopelessness', label: 'Feeling hopeless about things improving' },
      { value: 'functioning_change', label: 'Noticeable drop in keeping up with basic daily routines' },
    ],
  },
  {
    id: 'mood_duration',
    sectionCode: 'E',
    sectionTitle: 'Mood & emotional balance',
    field: 'moodDuration',
    question: 'How long have these mood changes lasted?',
    type: 'single_choice',
    condition: (a) => hasActiveSelections(a.moodItems),
    options: [
      { value: 'few_days', label: 'A few days' },
      { value: 'two_weeks', label: 'Two weeks or longer' },
      { value: 'months', label: 'Several months or off-and-on for a long time' },
    ],
  },
  {
    id: 'mood_interference',
    sectionCode: 'E',
    sectionTitle: 'Mood & emotional balance',
    field: 'moodInterference',
    question: 'How strongly does your mood affect your daily functioning right now?',
    type: 'scale',
    condition: (a) => hasActiveSelections(a.moodItems),
    scaleLabels: { min: 'Mild impact', max: 'Heavy daily impact', minVal: 1, maxVal: 4 },
  },

  // F. Self-esteem & confidence
  {
    id: 'esteem_items',
    sectionCode: 'F',
    sectionTitle: 'Self-esteem & confidence',
    field: 'esteemItems',
    question: 'How do you relate to yourself when facing mistakes, feedback, or social situations?',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'negative_selftalk', label: 'Harsh, critical inner self-talk' },
      { value: 'comparing', label: 'Frequently comparing myself unfavorably to others' },
      { value: 'fear_judgment', label: 'Holding back out of fear of being judged' },
      { value: 'compliments', label: 'Brushing off compliments or feeling undeserving' },
      { value: 'inadequacy', label: 'Feeling inadequate even when trying hard' },
      { value: 'boundaries', label: 'Difficulty saying no or setting personal boundaries' },
      { value: 'low_confidence', label: 'Low day-to-day confidence in my judgment' },
    ],
  },

  // G. Stress & burnout
  {
    id: 'stress_items',
    sectionCode: 'G',
    sectionTitle: 'Stress & burnout',
    field: 'stressItems',
    question: 'Are specific external pressures weighing on you right now?',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'academic_work', label: 'Heavy academic, exam, or workplace demands' },
      { value: 'family_relationship', label: 'Family responsibilities or household tension' },
      { value: 'overwhelmed', label: 'Feeling constantly behind on responsibilities' },
      { value: 'switching_off', label: 'Inability to mentally switch off after work or school' },
      { value: 'exhaustion', label: 'Burnout — feeling like I have nothing left in the tank' },
    ],
  },
  {
    id: 'stress_intensity',
    sectionCode: 'G',
    sectionTitle: 'Stress & burnout',
    field: 'stressIntensity',
    question: 'How intense does this pressure feel on a typical day?',
    type: 'scale',
    condition: (a) => hasActiveSelections(a.stressItems),
    scaleLabels: { min: 'Manageable', max: 'Overwhelming', minVal: 1, maxVal: 4 },
  },

  // H. Sleep & physical routine
  {
    id: 'sleep_items',
    sectionCode: 'H',
    sectionTitle: 'Sleep & physical routine',
    field: 'sleepItems',
    question: 'How has your sleep and daily rhythm been lately?',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'falling_asleep', label: 'Taking a long time to fall asleep' },
      { value: 'waking_up', label: 'Waking up repeatedly during the night' },
      { value: 'irregular_schedule', label: 'Very inconsistent sleep and wake times' },
      { value: 'screen_time', label: 'Late-night screen scrolling delaying sleep' },
      { value: 'daytime_tired', label: 'Waking up unrefreshed or tired throughout the day' },
      { value: 'routine_consistency', label: 'Struggling to keep regular meals, movement, or breaks' },
    ],
  },

  // I. Relationships & social well-being
  {
    id: 'relationship_items',
    sectionCode: 'I',
    sectionTitle: 'Relationships & connection',
    field: 'relationshipItems',
    question: 'How have your connections and communication with people around you felt?',
    type: 'multi_choice',
    options: [
      { value: 'none', label: 'Not experiencing difficulties in this area', exclusiveNone: true },
      { value: 'loneliness', label: 'Feeling lonely or isolated even around others' },
      { value: 'communication', label: 'Difficulty expressing what I actually feel or need' },
      { value: 'relationship_stress', label: 'Ongoing tension or conflict with someone important' },
      { value: 'fear_rejection', label: 'Pulling away out of fear of rejection or misunderstanding' },
      { value: 'asking_help', label: 'Reluctance to ask for support when I need it' },
    ],
  },

  // J. Personal goals & reflection
  {
    id: 'personal_goals',
    sectionCode: 'J',
    sectionTitle: 'Your personal goals',
    field: 'selectedGoals',
    question: 'What would feel most meaningful to improve or protect over the next few weeks?',
    helperText: 'Choose as many as feel genuinely relevant.',
    type: 'multi_choice',
    options: [
      { value: 'concentration', label: 'Better concentration & task follow-through' },
      { value: 'emotional_stability', label: 'Steadier emotional balance' },
      { value: 'confidence', label: 'Stronger self-confidence & boundaries' },
      { value: 'better_sleep', label: 'More restful, consistent sleep' },
      { value: 'less_overthinking', label: 'Quieting worry and overthinking' },
      { value: 'productivity', label: 'Sustainable productivity without burnout' },
      { value: 'relationships', label: 'Healthier communication & relationships' },
      { value: 'self_understanding', label: 'Clearer self-understanding' },
      { value: 'personal_growth', label: 'Intentional personal growth & habits' },
      { value: 'maintain_wellbeing', label: 'Maintaining already-good well-being' },
    ],
  },
  {
    id: 'personal_note',
    sectionCode: 'J',
    sectionTitle: 'Optional context',
    field: 'personalNote',
    question: 'Anything else you want your plan to keep in mind — or are you still unsure what is causing these feelings?',
    helperText: 'Completely optional. Leave blank or skip if you prefer.',
    type: 'text',
    placeholder: 'For example: "Exams are in three weeks and my sleep fell apart" or "I just feel off and am not sure why."',
  },
];

export const GOAL_LABELS: Record<GoalId, string> = {
  concentration: 'Better concentration',
  emotional_stability: 'Emotional stability',
  confidence: 'Self-confidence',
  better_sleep: 'Better sleep',
  less_overthinking: 'Reduced overthinking',
  productivity: 'Sustainable productivity',
  relationships: 'Healthier relationships',
  self_understanding: 'Self-understanding',
  personal_growth: 'Personal growth',
  maintain_wellbeing: 'Maintaining good well-being',
};
